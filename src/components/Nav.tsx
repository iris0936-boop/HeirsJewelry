import Link from "next/link";

const links = [
  { href: "/ring-builder", label: "Ring Builder" },
  { href: "/diamonds", label: "Diamonds" },
  { href: "/designs", label: "Designs" },
  { href: "/custom", label: "Custom" },
];

const shopLinks = links.slice(0, 3);

const navText = "text-[11px] uppercase tracking-[0.09em] text-ink transition hover:text-gold";

export function Nav() {
  return (
    <>
      <div className="bg-olive py-2.5 text-center text-[10px] uppercase tracking-[0.22em] text-[#f7f3e9]">
        Thoughtfully designed. Forever cherished.
      </div>
      <header className="sticky top-0 z-20 border-b border-ink/10 bg-cream/95 backdrop-blur">
        <div className="mx-auto grid max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-5 py-5 md:px-16 md:py-6">
          <nav className="hidden items-center gap-[30px] md:flex">
            {shopLinks.map((l) => (
              <Link key={l.href} href={l.href} className={navText}>
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Mobile menu */}
          <details className="group relative md:hidden">
            <summary className={`${navText} cursor-pointer list-none`}>Menu</summary>
            <div className="absolute left-0 top-8 flex w-48 flex-col gap-4 border border-ink/10 bg-cream p-5 shadow-lg">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className={navText}>
                  {l.label}
                </Link>
              ))}
            </div>
          </details>

          <Link
            href="/"
            className="font-display text-[28px] leading-none tracking-[0.18em] text-ink md:text-[38px]"
            aria-label="Heir’s Jewelry home"
          >
            HEIR’S
          </Link>

          <nav className="flex items-center justify-end gap-7">
            <Link href="/custom" className={`${navText} hidden md:inline`}>
              Custom
            </Link>
            <Link href="/custom" className={navText}>
              Book a consult
            </Link>
          </nav>
        </div>
      </header>
    </>
  );
}

const footerHeading = "text-[10px] uppercase tracking-[0.16em] text-[#e3d8c1]";
const footerLink = "text-xs text-[#d5d0c1] transition hover:text-white";

export function Footer() {
  return (
    <footer className="bg-olive text-[#d5d0c1]">
      <div className="mx-auto max-w-[1440px] px-5 pb-7 pt-[60px] md:px-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:justify-between">
          <div>
            <p className="font-display text-[54px] leading-[1.1] tracking-[0.15em] text-[#f3eddf]">HEIR’S</p>
            <p className="mt-5 text-sm leading-[1.65]">
              Quietly extraordinary.
              <br />
              Every day, always.
            </p>
          </div>
          <div className="flex flex-col gap-[13px] lg:items-center">
            <div className="flex flex-col gap-[13px]">
              <p className={footerHeading}>Explore</p>
              {links.map((l) => (
                <Link key={l.href} href={l.href} className={footerLink}>
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-[13px] lg:items-center">
            <div className="flex flex-col gap-[13px]">
              <p className={footerHeading}>We’re here to help</p>
              <Link href="/custom" className={footerLink}>
                Contact us
              </Link>
              <Link href="/custom" className={footerLink}>
                Book a consult
              </Link>
              <p className="text-xs">By appointment</p>
            </div>
          </div>
          <div className="flex flex-col gap-[13px] lg:items-end">
            <div className="flex flex-col gap-[13px]">
              <p className={footerHeading}>Get in touch</p>
              <p className="text-xs">hello@example.com</p>
              <p className="text-xs">(555) 555-0123</p>
            </div>
          </div>
        </div>
        <div className="mt-[58px] flex flex-col gap-2 border-t border-[#66695e] pt-[22px] text-[10px] sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Heir’s Jewelry. All rights reserved.</p>
          <p className="tracking-[0.07em]">UNITED STATES · USD $</p>
        </div>
      </div>
    </footer>
  );
}
