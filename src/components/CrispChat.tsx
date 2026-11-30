"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    $crisp: unknown[];
    CRISP_WEBSITE_ID: string;
  }
}

function applyMobileCrispOffset() {
  const box = document.getElementById("crisp-chatbox");
  if (!box) return false;
  box.style.setProperty("bottom", "80px", "important");
  return true;
}

function loadCrisp(websiteId: string) {
  if (document.getElementById("crisp-script")) return;
  window.$crisp = [];
  window.CRISP_WEBSITE_ID = websiteId;

  // Sur mobile : décaler le container Crisp au-dessus de la barre de navigation (64 px + 16 px marge).
  // On utilise un MutationObserver pour forcer le style inline dès que Crisp
  // ajoute son container au DOM — c'est la seule méthode fiable car les styles
  // CSS du parent ne pénètrent pas l'iframe interne de Crisp.
  if (window.innerWidth < 768) {
    const observer = new MutationObserver(() => {
      if (applyMobileCrispOffset()) observer.disconnect();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    // Désactiver l'observateur après 15 s pour ne pas fuir
    setTimeout(() => observer.disconnect(), 15000);
  }

  const script = document.createElement("script");
  script.id = "crisp-script";
  script.src = "https://client.crisp.chat/l.js";
  script.async = true;
  document.head.appendChild(script);
}

export function CrispChat() {
  const websiteId = process.env.NEXT_PUBLIC_CRISP_WEBSITE_ID;

  useEffect(() => {
    if (!websiteId) return;

    try {
      if (localStorage.getItem("gp-cookie-consent") === "accepted") {
        loadCrisp(websiteId);
        return;
      }
    } catch {}

    function onConsent(e: Event) {
      if ((e as CustomEvent).detail === "accepted") loadCrisp(websiteId!);
    }
    window.addEventListener("gp-cookie-consent", onConsent);
    return () => window.removeEventListener("gp-cookie-consent", onConsent);
  }, [websiteId]);

  return null;
}
