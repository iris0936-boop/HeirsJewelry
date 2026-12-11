import Link from "next/link";
import { DiamondBrowser } from "@/components/DiamondBrowser";
import { builderHref } from "@/components/RingBuilder";
import { getDiamonds, SHAPES, type Shape } from "@/data/diamonds";
import { getSetting } from "@/data/settings";

export const metadata = { title: "Find your diamond | Heir’s Jewelry" };

export default async function DiamondsPage({
  searchParams,
}: {
  searchParams: Promise<{ shape?: string; setting?: string; metal?: string }>;
}) {
  const { shape, setting: slug, metal } = await searchParams;
  // Accept ?shape=oval as well as ?shape=Oval.
  const matchedShape = SHAPES.find((s) => s.toLowerCase() === shape?.toLowerCase());
  const initialShapes: Shape[] = matchedShape ? [matchedShape] : [];

  // If the shopper already picked a setting, keep it while they choose a stone.
  const setting = slug ? await getSetting(slug) : undefined;
  const option = setting?.options.find((o) => o.metal === metal);
  const building = Boolean(setting && option);
  const cardQuery = setting && option ? builderHref("", { setting: setting.slug, metal: option.metal }) : "";

  const steps = [
    { n: "01", label: "Diamond", done: false, current: true },
    {
      n: "02",
      label: setting && option ? `${setting.name} · ${option.metal}` : "Setting",
      done: building,
      current: false,
      href: setting ? builderHref("/ring-builder/settings", {}) : undefined,
    },
    { n: "03", label: "Complete", done: false, current: false },
  ];

  return (
    <div className="bg-cream">
      <div className="mx-auto max-w-[1440px] px-5 pb-20 md:px-16">
        {/* Introduction (Figma "Diamond finder introduction") */}
        <section className="flex flex-col gap-[22px] py-[26px]">
          <nav aria-label="Breadcrumb" className="whitespace-pre text-[10px] font-medium uppercase tracking-[0.165em] text-gold">
            <Link href="/" className="hover:text-ink">
              Home
            </Link>
            {"  /  "}
            {building && (
              <>
                <Link href="/ring-builder" className="hover:text-ink">
                  Ring builder
                </Link>
                {"  /  "}
              </>
            )}
            <span className="text-ink">Diamonds</span>
          </nav>

          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-2">
              <h1 className="font-display text-[44px] leading-[1.04] text-ink sm:text-[62px]">
                {building ? "Choose your diamond." : "Find your diamond."}
              </h1>
              <p className="text-sm leading-[1.45] text-taupe">
                {setting && option
                  ? `Pick the center stone for your ${setting.name} in ${option.metal}.`
                  : "Start with a shape you love, then narrow the details that matter to you."}
              </p>
            </div>

            <ol className="flex items-center gap-4 sm:gap-6">
              {steps.map((s, i) => {
                const circle = s.current
                  ? "bg-olive text-paper"
                  : s.done
                    ? "border border-gold bg-selected text-ink"
                    : "border border-line bg-paper text-taupe";
                const body = (
                  <span className="flex items-center gap-[9px]">
                    <span className={`flex size-[34px] shrink-0 items-center justify-center rounded-full text-[10px] font-medium ${circle}`}>
                      {s.done ? "✓" : s.n}
                    </span>
                    <span className={`text-xs ${s.current ? "font-medium text-ink" : "text-taupe"}`}>{s.label}</span>
                  </span>
                );
                return (
                  <li key={s.n} className="flex items-center gap-4 sm:gap-6">
                    {i > 0 && <span className="h-px w-6 bg-line" aria-hidden />}
                    {s.href ? (
                      <Link href={s.href} className="hover:opacity-80">
                        {body}
                      </Link>
                    ) : (
                      body
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <DiamondBrowser diamonds={await getDiamonds()} initialShapes={initialShapes} cardQuery={cardQuery} />
      </div>
    </div>
  );
}
