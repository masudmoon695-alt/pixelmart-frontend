import { Container, PageHeader, SectionHeading } from "@/components/shared/container";
import { BadgeCheck, ShieldCheck, Sparkles, Store } from "lucide-react";
import { Reveal } from "@/components/shared/reveal";

const values = [
  { icon: Sparkles, title: "Quality over clutter", text: "PixelMart is designed to make good digital products easy to find, understand, and trust." },
  { icon: ShieldCheck, title: "Safe buying experience", text: "Clear product details, secure checkout, and verified purchase-based reviews keep decisions simple." },
  { icon: Store, title: "Built for creators", text: "Sellers get a focused space to publish products, manage sales, and grow with transparent feedback." },
  { icon: BadgeCheck, title: "Fair marketplace rules", text: "Admin review and clear status workflows help keep the catalog reliable for everyone." },
];

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="pb-16 sm:pb-20">
      <PageHeader
        eyebrow="About PixelMart"
        title="A calmer marketplace for digital products."
        description="PixelMart connects independent creators with people who build. From UI kits and templates to code, illustrations, and learning resources, every product is meant to be useful, clear, and ready to ship."
      />
      <Container className="py-14 sm:py-16">
        <Reveal>
          <SectionHeading
            eyebrow="What we stand for"
            title="Built around clarity and craft"
          />
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v, i) => {
            const Icon = v.icon;
            return (
              <Reveal key={v.title} delay={i * 0.04}>
                <div className="surface-card p-6 h-full">
                  <div className="h-11 w-11 rounded-[var(--radius-control)] bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center">
                    <Icon size={20} />
                  </div>
                  <h2 className="heading-card text-lg mt-5">{v.title}</h2>
                  <p className="mt-2 text-sm text-[var(--muted)] leading-7">{v.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="mt-12">
          <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-white p-8 sm:p-10">
            <span className="eyebrow mb-3">The catalog</span>
            <h2 className="heading-section text-2xl">What you can find here</h2>
            <p className="mt-3 text-[var(--muted)] leading-8 max-w-[70ch]">
              PixelMart supports a range of digital asset types including website templates, UI kits, code snippets, icons, illustrations, fonts, e-books, and presentations. Buyers get instant access after a successful purchase, and creators get a straightforward way to share their work.
            </p>
          </div>
        </Reveal>
      </Container>
    </div>
  );
}
