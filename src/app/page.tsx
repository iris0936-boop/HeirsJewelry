import Image from "next/image";
import Link from "next/link";
import { getDesign, type Design } from "@/data/designs";
import { formatPrice } from "@/data/diamond-types";
import { NewsletterForm } from "@/components/NewsletterForm";

// Landing page, built from the "Jewelry storefront" Figma design.
// Photos live in /public/home. Replace any of them with your own product photography.

const eyebrow = "text-[10px] uppercase tracking-[0.2em] text-gold";
const textLink = "whitespace-pre text-[11px] uppercase tracking-[0.12em] text-gold transition hover:text-ink";
const underlinedLink = `${textLink} underline underline-offset-4`;

const categories = [
  { label: "Necklaces", href: "/designs?category=Pendants", image: "/home/necklaces.png" },
  { label: "Earrings", href: "/designs?category=Earrings", image: "/home/earrings.png" },
  { label: "Rings", href: "/designs?category=Engagement%20Rings", image: "/home/rings.png" },
];

// One design per category. The photo is used until the design has its own image.
const signatures: { slug: string; fallbackImage: string }[] = [
  { slug: "bezel-pendant", fallbackImage: "/home/necklaces.png" },
  { slug: "martini-studs", fallbackImage: "/home/earrings.png" },
  { slug: "classic-solitaire", fallbackImage: "/home/rings.png" },
  { slug: "tennis-bracelet", fallbackImage: "/home/bracelet.png" },
];

export default function Home() {
  const signaturePieces = signatures
    .map(({ slug, fallbackImage }) => {
      const design = getDesign(slug);
      return design ? { design, image: design.images[0] ?? fallbackImage } : null;
    })
    .filter((p): p is { design: Design; image: string } => p !== null);

  return (
    <div className="bg-cream text-ink">
      {/* Hero */}
      <section className="mx-auto grid max-w-[1440px] lg:grid-cols-[650fr_790fr]">
        <div className="flex flex-col justify-between gap-16 px-5 pb-12 pt-14 md:px-16 lg:min-h-[660px] lg:pb-[70px] lg:pl-20 lg:pr-[50px] lg:pt-[92px]">
          <div className="flex flex-col items-start gap-[25px]">
            <p className={eyebrow}>The Everyday Heirlooms Collection</p>
            <h1 className="font-display text-[56px] leading-[0.98] sm:text-[72px] xl:text-[87px]">
              A little gold.
              <br />
              A part of you.
            </h1>
            <p className="max-w-[380px] text-[15px] leading-[1.7] text-muted">
              Quietly extraordinary jewelry for the moments that make a life. Find the pieces that feel like you.
            </p>
            <Link
              href="/designs"
              className="whitespace-pre bg-ink px-7 py-[18px] text-[11px] uppercase tracking-[0.15em] text-[#fbf8f2] transition hover:bg-olive"
            >
              {"Explore the collection  ↗"}
            </Link>
          </div>
          <p className="whitespace-pre text-[10px] uppercase tracking-[0.13em] text-gold">
            {"01 / 03    ———    Made to become yours"}
          </p>
        </div>
        <div className="relative h-[420px] sm:h-[560px] lg:h-[660px]">
          <Image
            src="/home/hero.png"
            alt="Woman in golden-hour light wearing a fine gold pendant"
            fill
            priority
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="object-cover"
          />
        </div>
      </section>

      {/* Brand introduction */}
      <section className="flex flex-col items-center gap-5 px-5 pb-[68px] pt-[70px] text-center">
        <p className={eyebrow}>The beauty is in the everyday</p>
        <p className="font-display text-[30px] leading-[1.1] sm:text-[39px] sm:leading-[1.03]">
          Not saved for a special occasion.
          <br />
          Made to make every day feel like one.
        </p>
      </section>

      {/* Shop by category */}
      <section className="mx-auto max-w-[1440px] px-5 pb-[84px] pt-6 md:px-16">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="font-display text-[40px] leading-[1.1] sm:text-[48px]">Find your everyday.</h2>
          <Link href="/designs" className={textLink}>
            {"Shop all jewelry  ↗"}
          </Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {categories.map((c) => (
            <Link key={c.label} href={c.href} className="group flex flex-col gap-[18px]">
              <div className="relative aspect-[421/395] overflow-hidden">
                <Image
                  src={c.image}
                  alt={c.label}
                  fill
                  sizes="(min-width: 640px) 33vw, 100vw"
                  className="object-cover transition duration-700 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex items-start justify-between font-display leading-[1.1]">
                <span className="text-[28px]">{c.label}</span>
                <span className="text-[22px] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Signature pieces */}
      <section className="bg-sand">
        <div className="mx-auto max-w-[1440px] px-5 pb-[72px] pt-[65px] md:px-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-3">
              <p className={eyebrow}>The pieces you come back to</p>
              <h2 className="font-display text-[40px] leading-[1.1] sm:text-[48px]">Signatures, for a reason.</h2>
            </div>
            <Link href="/designs" className={textLink}>
              {"Discover the edit  ↗"}
            </Link>
          </div>
          <div className="mt-[30px] grid grid-cols-2 gap-5 lg:grid-cols-4">
            {signaturePieces.map(({ design, image }) => (
              <Link key={design.slug} href={`/designs/${design.slug}`} className="group flex flex-col gap-4">
                <div className="relative aspect-[313/332] overflow-hidden">
                  <Image
                    src={image}
                    alt={design.name}
                    fill
                    sizes="(min-width: 1024px) 25vw, 50vw"
                    className="object-cover transition duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-col gap-[5px] leading-[1.5]">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm">{design.name}</p>
                    {design.startingPrice ? (
                      <p className="shrink-0 text-[13px]">from {formatPrice(design.startingPrice)}</p>
                    ) : null}
                  </div>
                  <p className="text-[11px] text-[#756d61]">{design.metal}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Our story */}
      <section className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 py-[90px] md:px-16 lg:grid-cols-[610px_1fr] lg:gap-[100px]">
        <div className="relative aspect-[610/540]">
          <Image
            src="/home/atelier.png"
            alt="Hands wearing gold rings resting on linen"
            fill
            sizes="(min-width: 1024px) 610px, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col items-start gap-7">
          <p className={eyebrow}>A quieter kind of luxury</p>
          <h2 className="font-display text-[44px] leading-[1.1] sm:text-[54px]">
            More than a piece.
            <br />
            Part of your story.
          </h2>
          <div className="max-w-[350px] space-y-[1.65em] text-[15px] leading-[1.65] text-muted">
            <p>
              The necklace you never take off. The ring that marks a new beginning. The earrings that feel like a
              signature.
            </p>
            <p>We believe the most beautiful jewelry is the kind you live in — and the kind that lives with you.</p>
          </div>
          <Link href="/custom" className={underlinedLink}>
            {"Design a piece with us  ↗"}
          </Link>
        </div>
      </section>

      {/* Gifting */}
      <section className="bg-linen">
        <div className="mx-auto grid max-w-[1440px] lg:grid-cols-2">
          <div className="flex flex-col items-start justify-center gap-[25px] px-5 py-16 md:px-16 lg:min-h-[480px] lg:pl-[100px] lg:pr-[70px]">
            <p className={eyebrow}>Little box. Endless meaning.</p>
            <h2 className="font-display text-[44px] leading-[1.1] sm:text-[54px]">
              For someone special.
              <br />
              Especially you.
            </h2>
            <p className="text-[15px] leading-[1.65] text-muted">
              A thoughtful gesture. A beautiful beginning.
              <br />
              Discover jewelry that says it all.
            </p>
            <Link href="/designs" className={underlinedLink}>
              {"Explore the gifting edit  ↗"}
            </Link>
          </div>
          <div className="relative h-[360px] lg:h-[480px]">
            <Image
              src="/home/gifting.png"
              alt="Gift box tied with ribbon beside a fine gold necklace"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="flex flex-col items-center gap-[17px] px-5 py-[72px] text-center">
        <p className={eyebrow}>Let’s stay close</p>
        <h2 className="font-display text-[36px] leading-[1.1] sm:text-[44px]">A little Heir’s in your inbox.</h2>
        <p className="text-[13px] leading-[1.65] text-muted">
          New collections, considered stories, and things worth keeping.
        </p>
        <NewsletterForm />
      </section>
    </div>
  );
}
