"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { useFocusTrap } from "./useFocusTrap";
import { GOOGLE_MAPS_URL } from "@/lib/website/constants";
import { whatsAppLink } from "@/lib/website/whatsapp";

const SEEN_KEY = "kudmayi-sale-popup-seen";
const DELAY_MS = 12_000;

type Props = {
  name: string;
  headline: string;
  subline: string;
  endsLabel: string;
  shopHref: string;
  whatsAppMessage: string;
};

/**
 * Sale pop-up. Opens once per browser session, after 12 seconds or once the
 * visitor has scrolled half the page, whichever comes first. Rendered only
 * while the promo is active (see lib/website/promo.ts).
 */
export function SalePopup({ name, headline, subline, endsLabel, shopHref, whatsAppMessage }: Props) {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const trapRef = useFocusTrap<HTMLDivElement>(open);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SEEN_KEY)) return;
    } catch {
      return; // storage blocked: don't risk showing it on every page
    }

    let shown = false;
    const show = () => {
      if (shown) return;
      shown = true;
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {}
      setOpen(true);
      cleanup();
    };
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max >= 0.5) show();
    };
    const timer = window.setTimeout(show, DELAY_MS);
    window.addEventListener("scroll", onScroll, { passive: true });
    function cleanup() {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    }
    return cleanup;
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <button
        type="button"
        aria-label="Close"
        onClick={() => setOpen(false)}
        className="absolute inset-0 bg-espresso/40"
      />
      <div
        ref={trapRef}
        className="bg-parchment relative grid w-full max-w-md overflow-hidden text-center shadow-[0_8px_32px_rgba(23,20,16,0.2)] sm:max-w-3xl sm:grid-cols-2"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- small static file, not worth the image pipeline */}
        <img
          src="/sale/popup.jpg"
          alt="Kudmayi groom in an ivory sherwani and matching turban"
          className="h-44 w-full object-cover object-[50%_25%] sm:h-full"
        />
        <div className="relative p-6 sm:p-9">
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close"
          className="u-caps bg-parchment absolute top-3 right-3 z-10 px-2 py-1"
        >
          Close
        </button>
        <p className="u-caps text-brass-deep mt-2">{name}</p>
        <h2 id={titleId} className="font-display mt-4 text-5xl leading-none whitespace-nowrap">
          {headline}
        </h2>
        <p className="font-display mt-3 text-xl">{subline}</p>
        <div className="bg-brass mx-auto mt-5 h-px w-12" aria-hidden="true" />
        <p className="text-muted mt-5 text-sm leading-relaxed">
          Hand embroidered by our karigars, made to order for your barat.
          <br />
          <span className="u-caps text-text">{endsLabel}</span>
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <a
            href={whatsAppLink(whatsAppMessage)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="u-caps bg-bark text-parchment px-5 py-3"
          >
            Tell us your wedding date
          </a>
          <Link
            href={shopHref}
            onClick={() => setOpen(false)}
            className="u-caps border-bark border px-5 py-3"
          >
            Shop the sale
          </Link>
          <a
            href={GOOGLE_MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="u-caps text-muted underline underline-offset-2"
          >
            Visit us on M.M. Alam Road
          </a>
        </div>
        </div>
      </div>
    </div>
  );
}
