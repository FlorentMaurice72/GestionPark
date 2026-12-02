"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { FeedbackModal } from "./FeedbackModal";
import {
  MenuIconProfil,
  MenuIconParametres,
  MenuIconAbonnement,
  MenuIconParrainage,
  MenuIconFeedback,
} from "./MenuIcons";

const ONGLETS = [
  { href: "/",           label: "Dashboard",  Icon: IconHome },
  { href: "/alertes",    label: "Alertes",    Icon: IconBell },
  { href: "/loyers",     label: "Loyers",     Icon: IconMoney },
  { href: "/biens",      label: "Biens",      Icon: IconBuilding },
  { href: "/locataires", label: "Locataires", Icon: IconPeople },
  { href: "/finances",   label: "Finances",   Icon: IconBarChart },
  { href: "/guide",      label: "Guide",      Icon: IconBook },
];

const TABS_BOTTOM = [
  { href: "/",           label: "Accueil" },
  { href: "/loyers",     label: "Loyers" },
  { href: "/biens",      label: "Biens" },
  { href: "/locataires", label: "Locataires" },
];

const PLUS_ITEMS = [
  { href: "/alertes",    label: "🔔 Alertes" },
  { href: "/finances",   label: "📊 Finances" },
  { href: "/guide",      label: "📖 Guide" },
  { href: "/parrainage", label: "🎁 Parrainer un ami" },
  { href: "/profil",     label: "⚙️ Mon compte" },
];

// ── SVG icons ────────────────────────────────────────────────────────────────

function IconHome({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

function IconMoney({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <circle cx="12" cy="12" r="2" />
      <path d="M6 12h.01M18 12h.01" />
    </svg>
  );
}

function IconBuilding({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="1" />
      <path d="M3 9h18M9 21V9" />
    </svg>
  );
}

function IconPeople({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function IconGrid({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
    </svg>
  );
}

function IconBell({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

function IconBarChart({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
      <line x1="2" y1="20" x2="22" y2="20" />
    </svg>
  );
}

function IconBook({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}

// ── Shared Logo ───────────────────────────────────────────────────────────────

function Logo() {
  return (
    <Link href="/" className="mr-2 flex flex-shrink-0 items-center gap-2 py-3">
      <svg width="26" height="20" viewBox="0 0 80 60" aria-hidden="true">
        <polygon points="30,4 50,14 30,24 10,14" fill="#20B2AA" />
        <polygon points="10,14 30,24 30,42 10,32" fill="#0097A7" />
        <polygon points="30,24 50,14 50,32 30,42" fill="#0047AB" />
        <polygon points="50,18 62,24 50,30 38,24" fill="#20B2AA" />
        <polygon points="50,30 62,24 62,38 50,44" fill="#0047AB" />
        <circle cx="26" cy="40" r="8" fill="#0097A7" />
        <circle cx="26" cy="40" r="3.5" fill="white" />
        <rect x="32" y="37" width="17" height="5" rx="2" fill="#0097A7" />
      </svg>
      <span
        className="hidden text-sm font-bold tracking-wide text-nuit dark:text-white sm:block"
        style={{ fontFamily: "var(--font-space-grotesk, sans-serif)" }}
      >
        GESTIONPARK
      </span>
    </Link>
  );
}

function initiales(email: string) {
  const parts = email.split("@")[0]?.split(/[.\-_]/) ?? [];
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return email.slice(0, 2).toUpperCase();
}

function MenuItem({
  href,
  icon,
  label,
  onClick,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center gap-3 px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-800"
    >
      <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center">{icon}</span>
      {label}
    </Link>
  );
}

function UserMenu({
  userEmail,
  signOutForm,
}: {
  userEmail: string;
  signOutForm: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const ini = initiales(userEmail);

  return (
    <div ref={ref} className="relative ml-2 flex-shrink-0">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="true"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full border border-neutral-200 py-1 pl-1 pr-3 text-sm font-medium text-neutral-700 transition-colors hover:border-neutral-400 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
      >
        <span
          className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white"
          style={{ backgroundColor: "#0047AB" }}
        >
          {ini}
        </span>
        <span className="hidden sm:block">Mon compte</span>
        <svg
          className={`h-3 w-3 text-neutral-400 transition-transform ${open ? "rotate-180" : ""}`}
          viewBox="0 0 12 12" fill="currentColor"
        >
          <path d="M6 8L1 3h10L6 8z" />
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-2xl sm:left-auto sm:right-0 dark:border-neutral-700 dark:bg-neutral-900">
          <div className="flex items-center gap-3 border-b border-neutral-100 px-4 py-3 dark:border-neutral-800">
            <span
              className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
              style={{ backgroundColor: "#0047AB" }}
            >
              {ini}
            </span>
            <span className="truncate text-sm text-neutral-500 dark:text-neutral-400">
              {userEmail}
            </span>
          </div>

          <div className="py-1">
            <MenuItem href="/profil?onglet=compte"      icon={<MenuIconProfil className="h-4 w-4" />}      label="Mon profil"            onClick={() => setOpen(false)} />
            <MenuItem href="/profil?onglet=securite"    icon={<MenuIconParametres className="h-4 w-4" />}  label="Paramètres du compte"  onClick={() => setOpen(false)} />
            <MenuItem href="/profil?onglet=facturation" icon={<MenuIconAbonnement className="h-4 w-4" />}  label="Abonnement"            onClick={() => setOpen(false)} />
          </div>

          <div className="border-t border-neutral-100 py-1 dark:border-neutral-800">
            <MenuItem href="/parrainage" icon={<MenuIconParrainage className="h-4 w-4" />} label="Parrainer un ami" onClick={() => setOpen(false)} />
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setFeedbackOpen(true);
              }}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center">
                <MenuIconFeedback className="h-4 w-4" />
              </span>
              Faire une remontée
            </button>
          </div>

          <div className="border-t border-neutral-100 py-1 dark:border-neutral-800">
            <div onClick={() => setOpen(false)}>
              {signOutForm}
            </div>
          </div>
        </div>
      )}

      <FeedbackModal
        userEmail={userEmail}
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
      />
    </div>
  );
}

// ── Mobile "Plus" drawer ──────────────────────────────────────────────────────

function MobilePlusDrawer({
  open,
  onClose,
  signOutForm,
}: {
  open: boolean;
  onClose: () => void;
  signOutForm?: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/30 md:hidden"
        onClick={onClose}
        aria-hidden="true"
      />
      <div id="plus-drawer" className="fixed bottom-16 left-0 right-0 z-50 rounded-t-2xl border-t border-neutral-200 bg-white pb-safe dark:border-neutral-700 dark:bg-neutral-900 md:hidden">
        <div className="flex flex-col py-2">
          {PLUS_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className="flex items-center px-5 py-3.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              {item.label}
            </Link>
          ))}
          <div className="mx-5 mt-1 border-t border-neutral-100 pt-1 dark:border-neutral-800">
            <div onClick={onClose}>{signOutForm}</div>
          </div>
        </div>
      </div>
    </>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export function AppNav({
  nombreUrgentes = 0,
  nombreImpayesMois = 0,
  userEmail = "",
  signOutForm,
}: {
  nombreUrgentes?: number;
  nombreImpayesMois?: number;
  userEmail?: string;
  signOutForm?: React.ReactNode;
}) {
  const pathname = usePathname();
  const [plusOpen, setPlusOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const plusIsActive = PLUS_ITEMS.some((item) => isActive(item.href));

  return (
    <>
      {/* ── Desktop top nav ── */}
      <nav aria-label="Navigation principale" className="flex items-center gap-1 border-b border-neutral-200 bg-white px-4 shadow-[0_2px_8px_rgba(0,0,0,0.04)] dark:border-neutral-800 dark:bg-neutral-900">
        <Logo />
        <div className="mx-2 hidden h-6 w-px flex-shrink-0 bg-neutral-200 dark:bg-neutral-700 md:block" aria-hidden="true" />
        <div className="hidden flex-1 items-center gap-0.5 overflow-x-auto py-2 md:flex">
          {ONGLETS.map((onglet) => {
            const actif = isActive(onglet.href);
            const { Icon } = onglet;
            return (
              <Link
                key={onglet.href}
                href={onglet.href}
                {...(onglet.href === "/biens" ? { "data-tour": "nav-biens" } : {})}
                className={`relative flex flex-shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm transition-colors ${
                  actif
                    ? "bg-brand/10 font-semibold text-brand dark:bg-canard/10 dark:text-canard"
                    : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
                }`}
              >
                <Icon className="h-[15px] w-[15px] flex-shrink-0" />
                {onglet.label}
                {onglet.href === "/alertes" && nombreUrgentes > 0 && (
                  <>
                    <span aria-hidden="true" className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                      {nombreUrgentes > 99 ? "99+" : nombreUrgentes}
                    </span>
                    <span className="sr-only">— {nombreUrgentes} alerte{nombreUrgentes > 1 ? "s" : ""} urgente{nombreUrgentes > 1 ? "s" : ""}</span>
                  </>
                )}
                {onglet.href === "/loyers" && nombreImpayesMois > 0 && (
                  <>
                    <span aria-hidden="true" className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-bold text-white">
                      {nombreImpayesMois > 99 ? "99+" : nombreImpayesMois}
                    </span>
                    <span className="sr-only">— {nombreImpayesMois} impayé{nombreImpayesMois > 1 ? "s" : ""}</span>
                  </>
                )}
              </Link>
            );
          })}
        </div>

        {/* User menu — visible on all screen sizes */}
        {signOutForm !== undefined && (
          <UserMenu userEmail={userEmail} signOutForm={signOutForm} />
        )}
      </nav>

      {/* ── Mobile bottom tab bar ── */}
      <nav
        aria-label="Navigation mobile"
        className="fixed bottom-0 left-0 right-0 z-30 flex border-t border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        {TABS_BOTTOM.map((tab) => {
          const actif = isActive(tab.href);
          const Icon =
            tab.href === "/" ? IconHome :
            tab.href === "/loyers" ? IconMoney :
            tab.href === "/biens" ? IconBuilding :
            IconPeople;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`relative flex flex-1 flex-col items-center justify-center gap-0.5 py-2.5 text-[10px] font-medium transition-colors ${
                actif
                  ? "text-brand dark:text-canard"
                  : "text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
              }`}
            >
              <Icon className="h-5 w-5" />
              {tab.label}
              {tab.href === "/loyers" && nombreImpayesMois > 0 && (
                <>
                  <span aria-hidden="true" className="absolute right-[calc(50%-16px)] top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-500 px-1 text-[9px] font-bold text-white">
                    {nombreImpayesMois > 9 ? "9+" : nombreImpayesMois}
                  </span>
                  <span className="sr-only">{nombreImpayesMois} impayé{nombreImpayesMois > 1 ? "s" : ""}</span>
                </>
              )}
            </Link>
          );
        })}

        {/* Plus button */}
        <button
          onClick={() => setPlusOpen((v) => !v)}
          aria-expanded={plusOpen}
          aria-haspopup="true"
          aria-controls="plus-drawer"
          className={`flex flex-1 flex-col items-center justify-center gap-0.5 py-2.5 text-[10px] font-medium transition-colors ${
            plusIsActive || plusOpen
              ? "text-brand dark:text-canard"
              : "text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
          }`}
        >
          <IconGrid className="h-5 w-5" />
          Plus
          {nombreUrgentes > 0 && (
            <>
              <span aria-hidden="true" className="absolute right-[calc(10%-8px)] top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-bold text-white">
                {nombreUrgentes > 9 ? "9+" : nombreUrgentes}
              </span>
              <span className="sr-only">{nombreUrgentes} alerte{nombreUrgentes > 1 ? "s" : ""} urgente{nombreUrgentes > 1 ? "s" : ""}</span>
            </>
          )}
        </button>
      </nav>

      {/* Plus drawer */}
      <MobilePlusDrawer
        open={plusOpen}
        onClose={() => setPlusOpen(false)}
        signOutForm={signOutForm}
      />

      {/* Spacer so page content isn't hidden behind fixed bottom nav on mobile */}
      <div className="h-16 md:hidden" aria-hidden="true" />
    </>
  );
}
