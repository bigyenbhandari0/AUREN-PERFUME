import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { CollectionReveal } from "@/components/CollectionReveal";
import { PerfumeScene } from "@/components/PerfumeScene";
import { Button } from "@/components/ui/button";
import { perfumes, formatNPR } from "@/lib/perfumes";
import { perfumeImages, storyBackground } from "@/lib/perfume-assets";
import { useCart, MAX_QTY } from "@/lib/cart";
import { showroom, enquiryLinks } from "@/lib/showroom";
import { buildEnquiryMessage } from "@/lib/enquiry";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${showroom.brandName} — The after-dark collection` },
      { name: "description", content: "Discover the after-dark collection: an immersive boutique fragrance showroom. Explore scent notes, bottle sizes and enquire directly with the seller." },
      { property: "og:title", content: `${showroom.brandName} — The after-dark collection` },
      { property: "og:description", content: "Five expressions. One lasting impression." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(storyBackground.startsWith("https://") ? [
        { property: "og:image", content: storyBackground },
        { name: "twitter:image", content: storyBackground },
      ] : []),
    ],
  }),
  component: Index,
});

function Index() {
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);
  const [introActive, setIntroActive] = useState(false);
  const cart = useCart();
  const [bagOpen, setBagOpen] = useState(false);
  const closeBag = useCallback(() => setBagOpen(false), []);
  const [homeSignal, setHomeSignal] = useState(0);

  const pendingNavigation = useRef<MutationObserver | null>(null);
  useEffect(() => () => pendingNavigation.current?.disconnect(), []);

  const navigateSection = (event: MouseEvent<HTMLDivElement>) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const hash = link.getAttribute("href");
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (!target) return;
    event.preventDefault();
    pendingNavigation.current?.disconnect();
    const scroll = () => {
      pendingNavigation.current?.disconnect();
      pendingNavigation.current = null;
      target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
      window.history.replaceState(window.history.state, "", hash);
    };
    if (document.querySelector(".detail-room")) {
      pendingNavigation.current = new MutationObserver(() => {
        if (!document.querySelector(".detail-room")) requestAnimationFrame(scroll);
      });
      pendingNavigation.current.observe(document.body, { childList: true, subtree: true });
      setHomeSignal((value) => value + 1);
    } else scroll();
  };

  return (
    <div id="top" className="stone min-h-screen text-foreground" onClick={navigateSection}>
      <CollectionReveal onActive={setIntroActive} />
      <div inert={introActive}>
      <Header count={cart.count} onBag={() => setBagOpen(true)} onHome={() => setHomeSignal((value) => value + 1)} />
      <main>
        <PerfumeScene homeSignal={homeSignal} onAdd={(id, size) => { cart.add(id, size); setBagOpen(true); }} />
        <Story />
      </main>
      <Footer />

      <Bag open={bagOpen} onClose={closeBag} cart={cart} />
      </div>
    </div>
  );
}

function Header({ count, onBag, onHome }: { count: number; onBag: () => void; onHome: () => void }) {
  return (
    <header className="boutique-header">
      <a href="#top" onClick={onHome} className="min-w-0 truncate font-serif text-2xl tracking-wide">
        {showroom.brandName}
      </a>
      <nav className="flex shrink-0 items-center gap-5 text-xs uppercase tracking-[0.2em] text-muted-foreground md:gap-8">
        <a href="#collection" onClick={onHome} className="hidden py-2 transition-colors hover:text-foreground sm:inline">Collection</a>
        <a href="#story" onClick={onHome} className="hidden py-2 transition-colors hover:text-foreground sm:inline">Our story</a>
        <BagButton count={count} onClick={onBag} />
      </nav>
    </header>
  );
}

function BagButton({ count, onClick }: { count: number; onClick: () => void }) {
  return (
    <Button variant="ghost"
      onClick={onClick}
      className="flex min-h-11 items-center gap-2 border border-border px-4 text-xs uppercase tracking-[0.2em] text-foreground transition-colors hover:bg-accent focus-visible:bg-accent"
      aria-label={`Open fragrance selection, ${count} items`}
    >
      Selection
      <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] text-primary-foreground">{count}</span>
    </Button>
  );
}

function Story() {
  const sectionRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    section.classList.add("story-motion-ready");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    section.querySelectorAll(".story-reveal").forEach((element) => observer.observe(element));
    return () => { observer.disconnect(); section.classList.remove("story-motion-ready"); };
  }, []);
  return (
    <section ref={sectionRef} id="story" className="boutique-story">
      <img src={storyBackground} alt="" aria-hidden loading="lazy" className="story-texture" />
      <div className="story-inner">
        <div className="story-heading">
          <p className="story-eyebrow story-reveal"><span>01 / Our philosophy</span><span className="story-hairline" /></p>
          <h2><span className="story-title-line story-reveal">A presence.</span><em className="story-title-line story-reveal">An impression.</em></h2>
        </div>
        <div className="story-copy">
          <span className="story-star" aria-hidden="true">✧</span>
          <p className="story-reveal">Fragrance is a quiet form of expression. A trace of warmth, a familiar texture, a moment that stays with you.</p>
          <p className="story-reveal">Five distinct compositions. Each with its own character. Discover the one that feels like you.</p>
          <a href="#collection" className="story-link story-reveal">Explore the collection <span aria-hidden="true">↗</span></a>
        </div>
        <div className="story-footnote story-reveal"><span>Atmosphere / Texture / Contrast</span><span>The after-dark collection</span></div>
      </div>
    </section>
  );
}

function Footer() {
  const creditRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = creditRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.add("is-visible");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.classList.add("is-visible");
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <footer className="boutique-footer">
      <div className="footer-topline">
        <span className="footer-boutique">{showroom.brandName}</span>
        <nav aria-label="Footer"><a href="#collection">Collection</a><a href="#story">Our story</a><a href="#top">Back to top ↑</a></nav>
      </div>
      <div className="footer-credit-stage">
        <p ref={creditRef} className="auren-credit">
          <span className="auren-byline">Designed by</span>
          <span className="auren-name">{showroom.designerCredit}</span>
        </p>
      </div>
      <div className="footer-baseline"><span>Interactive fragrance showroom</span><span>{enquiryLinks("Hello, I'd like to enquire about your fragrances.").whatsapp ? <a href={enquiryLinks("Hello, I'd like to enquire about your fragrances.").whatsapp!} target="_blank" rel="noopener noreferrer">Contact via WhatsApp</a> : enquiryLinks("Hello, I'd like to enquire about your fragrances.").email ? <a href={enquiryLinks("Hello, I'd like to enquire about your fragrances.").email!}>Contact via email</a> : "Showroom preview — seller contact pending"}</span></div>
    </footer>
  );
}

export function Bag({ open, onClose, cart }: { open: boolean; onClose: () => void; cart: ReturnType<typeof useCart> }) {
  const [notice, setNotice] = useState("");
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const message = buildEnquiryMessage(cart.items);
  const links = enquiryLinks(message);

  useEffect(() => {
    if (!open) {
      setNotice("");
      return;
    }
    const originalFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "Tab") {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], textarea:not([disabled]), summary'
        )).filter((element) => element.getClientRects().length > 0);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      originalFocus?.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  const copyEnquiry = async () => {
    if (!message) return;
    try {
      await navigator.clipboard.writeText(message);
      setNotice("Enquiry copied. Share it with the seller to request availability.");
    } catch {
      setNotice("Automatic copying is unavailable. Expand the enquiry text below to select and copy it.");
    }
  };

  return (
    <div className={"fixed inset-0 z-50 " + (open ? "" : "pointer-events-none")}
      {...(open ? { "data-bag-open": "" } : {})} aria-hidden={!open} inert={!open}>
      <div onClick={onClose} className={"absolute inset-0 bg-overlay transition-opacity duration-500 " + (open ? "opacity-100" : "opacity-0")} />
      <aside ref={dialogRef}
        role="dialog" aria-modal="true" aria-label="Fragrance selection"
        className={"absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-border bg-card transition-transform duration-500 ease-[var(--ease-lux)] " + (open ? "translate-x-0" : "translate-x-full")}
      >
        <div className="flex items-center justify-between border-b border-border p-6">
          <h2 className="font-serif text-3xl">Your selection</h2>
          <Button variant="ghost" ref={closeRef} onClick={onClose} tabIndex={open ? 0 : -1}
            className="min-h-11 text-xs uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground">Close</Button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          {cart.items.length === 0 ? (
            <div className="py-20 text-center">
              <p className="font-serif text-2xl">Your selection is empty.</p>
              <p className="mt-2 text-sm text-muted-foreground">Discover the after-dark collection.</p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {cart.items.map((item) => {
                const product = perfumes.find((p) => p.id === item.id);
                if (!product) return null;
                return (
                  <li key={item.id + item.size} className="flex gap-4 py-5">
                    <img src={perfumeImages[product.id] ?? ""} alt="" aria-hidden="true"
                      className="h-24 w-16 shrink-0 border border-border object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between gap-2">
                        <p className="font-serif text-xl">{product.name}</p>
                        <p className="text-sm">{formatNPR(product.prices[item.size] * item.qty)}</p>
                      </div>
                      <p className="text-xs text-muted-foreground">{item.size} ml · {formatNPR(product.prices[item.size])}</p>
                      <div className="mt-3 flex items-center gap-3">
                        <Button variant="ghost" tabIndex={open ? 0 : -1} aria-label={"Decrease " + product.name + " quantity"}
                          onClick={() => cart.setQty(item.id, item.size, item.qty - 1)}
                          className="grid h-9 w-9 place-items-center border border-border transition-colors hover:bg-accent">−</Button>
                        <span className="w-5 text-center text-sm" aria-label={"Quantity " + item.qty}>{item.qty}</span>
                        <Button variant="ghost" disabled={item.qty >= MAX_QTY} tabIndex={open ? 0 : -1}
                          aria-label={"Increase " + product.name + " quantity"}
                          onClick={() => cart.setQty(item.id, item.size, item.qty + 1)}
                          className="grid h-9 w-9 place-items-center border border-border transition-colors hover:bg-accent">+</Button>
                        <Button variant="ghost" tabIndex={open ? 0 : -1} onClick={() => cart.remove(item.id, item.size)}
                          className="ml-auto text-xs uppercase tracking-[0.15em] text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline">Remove</Button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        {cart.items.length > 0 && (
          <div className="max-h-[55vh] overflow-y-auto border-t border-border p-6">
            <div className="flex justify-between gap-4">
              <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Indicative subtotal</span>
              <span className="font-serif text-2xl">{formatNPR(cart.subtotal)}</span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              Enquiries are not orders. Availability, delivery and the final price are confirmed by the seller.
              No payment is collected here.
            </p>
            {links.whatsapp && <a href={links.whatsapp} target="_blank" rel="noopener noreferrer"
              className="mt-4 flex min-h-12 w-full items-center justify-center bg-primary px-4 text-center text-sm uppercase tracking-[0.15em] text-primary-foreground hover:opacity-90">
              Enquire on WhatsApp
            </a>}
            {links.email && <a href={links.email}
              className="mt-3 flex min-h-12 w-full items-center justify-center border border-border px-4 text-center text-sm uppercase tracking-[0.15em] text-foreground hover:bg-accent">
              Enquire by email
            </a>}
            {!links.whatsapp && !links.email && <p role="status" className="mt-4 border border-border p-3 text-sm text-muted-foreground">
              Showroom preview: the business has not configured an enquiry contact yet. You can copy your selection below.
            </p>}
            <Button variant="outline" onClick={copyEnquiry} className="mt-3 min-h-11 w-full">
              Copy enquiry
            </Button>
            <details className="mt-3 text-xs text-muted-foreground">
              <summary className="cursor-pointer py-2">View enquiry text</summary>
              <textarea readOnly aria-label="Enquiry text" value={message} rows={6}
                className="mt-2 w-full resize-y border border-border bg-card p-3 text-foreground" />
            </details>
            {notice && <p role="status" className="mt-3 text-sm text-muted-foreground">{notice}</p>}
          </div>
        )}
      </aside>
    </div>
  );
}
