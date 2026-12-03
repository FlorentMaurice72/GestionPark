"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    $crisp: unknown[];
    CRISP_WEBSITE_ID: string;
  }
}

function loadCrisp(websiteId: string, nonce?: string) {
  if (document.getElementById("crisp-script")) return;
  window.$crisp = [];
  window.CRISP_WEBSITE_ID = websiteId;

  // Masquer le widget sur mobile : il chevauche la barre de navigation inférieure.
  if (window.innerWidth < 768) {
    window.$crisp.push(["do", "chat:hide"]);
  }

  const script = document.createElement("script");
  script.id = "crisp-script";
  script.src = "https://client.crisp.chat/l.js";
  script.async = true;
  if (nonce) script.setAttribute("nonce", nonce);
  document.head.appendChild(script);
}

export function CrispChat({ nonce }: { nonce?: string }) {
  const websiteId = process.env.NEXT_PUBLIC_CRISP_WEBSITE_ID;

  useEffect(() => {
    if (!websiteId) return;

    try {
      if (localStorage.getItem("gp-cookie-consent") === "accepted") {
        loadCrisp(websiteId, nonce);
        return;
      }
    } catch {}

    function onConsent(e: Event) {
      if ((e as CustomEvent).detail === "accepted") loadCrisp(websiteId!, nonce);
    }
    window.addEventListener("gp-cookie-consent", onConsent);
    return () => window.removeEventListener("gp-cookie-consent", onConsent);
  }, [websiteId, nonce]);

  return null;
}
