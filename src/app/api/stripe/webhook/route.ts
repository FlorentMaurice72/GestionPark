import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { envoyerEmailPaiementEchoue } from "@/lib/email";
import type Stripe from "stripe";

export const runtime = "nodejs";

// Webhook Stripe — événements traités :
//   checkout.session.completed       → abonnement créé + crédit parrainage parrain
//   customer.subscription.updated    → changement de statut
//   customer.subscription.deleted    → résiliation
//   invoice.payment_failed           → email alerte au bailleur

async function crediterParrain(filleulAdminId: number): Promise<void> {
  const filleul = await prisma.admin.findUnique({
    where: { id: filleulAdminId },
    select: { referredById: true },
  });
  if (!filleul?.referredById) return;

  const parrain = await prisma.admin.findUnique({
    where: { id: filleul.referredById },
    select: { stripeSubscriptionId: true, stripeCustomerId: true },
  });
  if (!parrain?.stripeSubscriptionId) return;

  // Crée un coupon 100 % pendant 1 mois et l'applique à l'abonnement du parrain.
  // Idempotency key : garantit qu'un double-appel (retry webhook) ne crédite pas 2×.
  const coupon = await stripe.coupons.create(
    {
      percent_off: 100,
      duration: "once",
      name: "1 mois offert — parrainage",
      max_redemptions: 1,
    },
    { idempotencyKey: `parrainage-${filleulAdminId}` },
  );
  await stripe.subscriptions.update(parrain.stripeSubscriptionId, {
    discounts: [{ coupon: coupon.id }],
  });
}

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");

  if (!sig) return NextResponse.json({ error: "Signature manquante" }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return NextResponse.json({ error: "Signature invalide" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.mode !== "subscription") break;
      const sub = await stripe.subscriptions.retrieve(session.subscription as string);
      const adminId = sub.metadata?.adminId;
      if (!adminId) break;

      const plan = sub.metadata?.plan ?? "essentiel";
      const periodEnd = (sub as unknown as { current_period_end?: number }).current_period_end;
      const trialEnd = (sub as unknown as { trial_end?: number | null }).trial_end;
      const numericAdminId = parseInt(adminId);
      await prisma.admin.update({
        where: { id: numericAdminId },
        data: {
          stripeSubscriptionId: sub.id,
          subscriptionStatus: sub.status,
          subscriptionPlan: plan,
          subscriptionCurrentPeriodEnd: periodEnd ? new Date(periodEnd * 1000) : null,
          // Synchronise la fin d'essai avec la date réelle Stripe (peut différer de l'inscription)
          ...(trialEnd ? { trialEndsAt: new Date(trialEnd * 1000) } : {}),
        },
      });
      // Crédite le parrain si le filleul vient de souscrire.
      await crediterParrain(numericAdminId).catch(() => {});
      break;
    }

    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      const adminId = sub.metadata?.adminId;
      const plan = sub.metadata?.plan;
      const subPeriodEnd = (sub as unknown as { current_period_end?: number }).current_period_end;
      const periodEndDate = subPeriodEnd ? new Date(subPeriodEnd * 1000) : null;
      const updateData = {
        subscriptionStatus: sub.status,
        subscriptionCurrentPeriodEnd: periodEndDate,
        ...(plan ? { subscriptionPlan: plan } : {}),
      };
      if (!adminId) {
        const admin = await prisma.admin.findFirst({ where: { stripeSubscriptionId: sub.id } });
        if (!admin) break;
        await prisma.admin.update({ where: { id: admin.id }, data: updateData });
      } else {
        const id = parseInt(adminId);
        if (isNaN(id)) break;
        await prisma.admin.update({ where: { id }, data: updateData });
      }
      break;
    }

    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice;
      const custId = typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id;
      if (!custId) break;
      const admin = await prisma.admin.findFirst({ where: { stripeCustomerId: custId }, select: { email: true } });
      if (admin) {
        await envoyerEmailPaiementEchoue(admin.email).catch(() => {});
      }
      break;
    }
  }

  return NextResponse.json({ received: true });
}
