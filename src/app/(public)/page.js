import Link from "next/link";
import { ArrowRight, ArrowUpRight, ShieldCheck, Download, Store, FileText, Sparkles, Users, BadgeCheck } from "lucide-react";
import { Container, SectionHeading } from "@/components/shared/container";
import { AssetShelf } from "@/components/shared/asset-shelf";
import { SearchBar } from "@/components/search/search-bar";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/shared/avatar";
import { Rating } from "@/components/shared/rating";
import { EmptyState } from "@/components/shared/states";
import { Reveal } from "@/components/shared/reveal";
import { serverApi } from "@/lib/api";

export const metadata = {
  title: "PixelMart — Digital assets, ready to ship",
  description: "Buy and sell high-quality digital products. Templates, UI kits, code, illustrations, and more from verified creators.",
};

async function safeFetch(path) {
  try {
    const res = await serverApi(path, { next: { revalidate: 60 } });
    return res?.data ?? res;
  } catch {
    return null;
  }
}

function getList(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.items)) return data.items;
  if (Array.isArray(data.products)) return data.products;
  if (Array.isArray(data.sellers)) return data.sellers;
  if (Array.isArray(data.reviews)) return data.reviews;
  if (Array.isArray(data.creators)) return data.creators;
  return [];
}

const WHY_FEATURES = [
  {
    icon: ShieldCheck,
    title: "Secure purchase",
    desc: "Payments are handled through Stripe Checkout, so your payment details stay protected.",
    size: "lg:col-span-7",
    featured: true,
  },
  {
    icon: Download,
    title: "Instant download",
    desc: "Get access to your files right after a successful payment, with downloads available in your dashboard.",
    size: "lg:col-span-5",
  },
  {
    icon: Store,
    title: "Seller tools",
    desc: "Creators get a dedicated dashboard to publish products, track sales, and manage earnings.",
    size: "lg:col-span-5",
  },
  {
    icon: FileText,
    title: "Clear product info",
    desc: "See file type, size, previews, and real reviews before you buy — no surprises.",
    size: "lg:col-span-7",
  },
];

const STEPS = [
  { step: "01", title: "Find the right asset", desc: "Search by name, creator, software, or asset type. Filter by category, price, rating, and file format." },
  { step: "02", title: "Purchase securely", desc: "Check out with Stripe. Your payment is processed safely and your order is tracked in your dashboard." },
  { step: "03", title: "Download and build", desc: "Access your files instantly after payment. Leave a review to help other buyers and creators." },
];

export default async function HomePage() {
  const [featured, trending, recent, creators, reviews] = await Promise.all([
    safeFetch("/products/featured?limit=6"),
    safeFetch("/products/trending?limit=4"),
    safeFetch("/products/recent?limit=4"),
    safeFetch("/sellers/featured?limit=4"),
    safeFetch("/reviews/latest?limit=4"),
  ]);

  const featuredList = getList(featured).slice(0, 6);
  const trendingList = getList(trending).slice(0, 4);
  const recentList = getList(recent).slice(0, 4);
  const creatorList = getList(creators).slice(0, 4);
  const reviewList = getList(reviews).slice(0, 4);

  return (
    <div>
      {/* Hero — the one bold moment */}
      <section className="relative border-b border-[var(--border)] bg-white">
        <Container className="py-12 sm:py-16 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-6">
            <div className="lg:col-span-6 max-w-2xl">
              <span className="eyebrow mb-6">
                <Sparkles size={15} className="text-[var(--primary)]" />
                The marketplace for thoughtful digital products
              </span>
              <h1 className="heading-display text-[2.65rem] sm:text-5xl lg:text-[3.6rem]">
                Digital assets that feel <span className="text-[var(--primary)]">ready to ship.</span>
              </h1>
              <p className="mt-5 text-base sm:text-lg text-[var(--muted)] leading-8 max-w-[58ch]">
                Discover templates, UI kits, code, illustrations, and more from independent creators. Buy with confidence, download instantly, and build something better.
              </p>

              <div className="mt-8 max-w-xl">
                <SearchBar />
                <p className="mt-3 text-xs text-[var(--muted)]">
                  Try: <span className="text-[var(--ink)]">dashboard UI kit</span>, <span className="text-[var(--ink)]">Next.js template</span>, <span className="text-[var(--ink)]">icon pack</span>
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link href="/products">
                  <Button size="lg" className="gap-2">
                    Explore products <ArrowRight size={16} />
                  </Button>
                </Link>
                <div className="flex items-center gap-4 text-sm text-[var(--muted)]">
                  <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[var(--success)]" />Instant downloads</span>
                  <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[var(--success)]" />Secure checkout</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 lg:pl-4">
              <AssetShelf />
            </div>
          </div>
        </Container>
      </section>

      {/* Featured Products — calm 3-column shelf */}
      <section className="py-16 sm:py-20">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="Featured"
              title="Handpicked for builders"
              description="Quality digital products from creators who care about the details."
              actions={<Link href="/products"><Button variant="outline">View all products <ArrowUpRight size={15} /></Button></Link>}
            />
          </Reveal>
          {featuredList.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featuredList.map((p, i) => (
                <Reveal key={p._id || p.id || p.slug} delay={Math.min(i, 5) * 0.04}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Featured products are on the way"
              description="Once the marketplace has approved products, they'll appear here. In the meantime, explore the full catalog."
              action={<Link href="/products"><Button>Explore products</Button></Link>}
            />
          )}
        </Container>
      </section>

      {/* Trending — ranked horizontal rail */}
      <section className="py-16 sm:py-20 bg-white border-y border-[var(--border)]">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="Trending now"
              title="Popular picks this week"
              description="Products creators are buying and using right now."
              actions={<Link href="/products?sort=popular"><Button variant="ghost" className="text-[var(--primary)]">See trending <ArrowRight size={16} /></Button></Link>}
            />
          </Reveal>
          {trendingList.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {trendingList.map((p, i) => (
                <Reveal key={p._id || p.id || p.slug} delay={i * 0.05} className="flex flex-col">
                  <div className="mb-3 flex items-baseline gap-2">
                    <span className="font-[family-name:var(--font-heading)] text-2xl font-bold leading-none text-[var(--primary)]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="h-px flex-1 bg-[var(--border)]" />
                  </div>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          ) : (
            <EmptyState title="Trending picks will appear here" description="As buyers discover and purchase products, the most popular ones will be ranked here." />
          )}
        </Container>
      </section>

      {/* Featured Creators */}
      <section className="py-16 sm:py-20">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="Creators"
              title="Meet the people behind the work"
              description="Independent designers and developers building useful digital products."
              actions={<Link href="/become-a-seller"><Button variant="outline">Become a seller</Button></Link>}
            />
          </Reveal>
          {creatorList.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {creatorList.map((c, i) => {
                const id = c._id || c.id;
                const name = c.name || c.storeName || "Creator";
                const count = c.productCount ?? c.publishedCount ?? c.totalProducts ?? 0;
                return (
                  <Reveal key={id || name} delay={i * 0.04}>
                    <Link href={`/sellers/${id}`} className="group surface-card hover-lift flex flex-col p-5 h-full">
                      <div className="flex items-center gap-4">
                        <Avatar src={c.image || c.avatar} name={name} size="lg" />
                        <div className="min-w-0">
                          <h3 className="heading-card text-base truncate group-hover:text-[var(--primary)] transition-colors">{name}</h3>
                          <p className="text-sm text-[var(--muted)]">{count} published {count === 1 ? "product" : "products"}</p>
                        </div>
                      </div>
                      {c.bio ? <p className="mt-4 text-sm text-[var(--muted)] line-clamp-2 leading-6">{c.bio}</p> : null}
                      <span className="mt-auto pt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)]">
                        View profile <ArrowUpRight size={15} />
                      </span>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={Users}
              title="Creators will appear here"
              description="When sellers publish products, their profiles will be featured here."
              action={<Link href="/become-a-seller"><Button variant="outline">Apply as a seller</Button></Link>}
            />
          )}
        </Container>
      </section>

      {/* Why PixelMart — asymmetric feature layout */}
      <section className="py-16 sm:py-20 bg-white border-y border-[var(--border)]">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="Why PixelMart"
              title="A calmer way to buy and sell digital work"
              description="Everything you need to trade digital products with clarity and confidence."
            />
          </Reveal>
          <div className="grid gap-5 lg:grid-cols-12">
            {WHY_FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.04} className={f.size}>
                <div className={f.featured
                  ? "h-full rounded-[var(--radius-card)] bg-[var(--ink)] text-white p-7 sm:p-9 flex flex-col justify-between min-h-[220px]"
                  : "h-full rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-tint)] p-7 flex flex-col justify-between min-h-[220px]"}>
                  <div className={f.featured
                    ? "h-12 w-12 rounded-[var(--radius-control)] bg-white/10 text-[var(--accent)] flex items-center justify-center"
                    : "h-12 w-12 rounded-[var(--radius-control)] bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center"}>
                    <f.icon size={22} />
                  </div>
                  <div className="mt-8 max-w-[48ch]">
                    <h3 className="heading-card text-xl sm:text-2xl">{f.title}</h3>
                    <p className={f.featured ? "mt-2 text-sm sm:text-base text-white/75 leading-7" : "mt-2 text-sm sm:text-base text-[var(--muted)] leading-7"}>{f.desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Customer Reviews */}
      <section className="py-16 sm:py-20">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="Customer reviews"
              title="Trusted by creators and buyers"
              description="Real feedback from people using products from the marketplace."
            />
          </Reveal>
          {reviewList.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {reviewList.map((r, i) => {
                const reviewer = r.user || r.buyer;
                const name = reviewer?.name || r.reviewerName || r.name || "Customer";
                const comment = r.comment || r.review || r.text || "";
                const rating = r.rating || 5;
                const productName = r.product?.name || r.productName || "Product";
                return (
                  <Reveal key={r._id || r.id || i} delay={i * 0.04}>
                    <div className="surface-card p-5 flex flex-col h-full">
                      <Rating value={rating} showValue={false} />
                      <p className="mt-4 text-sm text-[var(--muted)] leading-7 flex-1">&ldquo;{comment}&rdquo;</p>
                      <div className="mt-5 pt-4 border-t border-[var(--border-soft)] flex items-center gap-3">
                        <Avatar src={reviewer?.image || r.avatar} name={name} size="sm" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[var(--ink)] truncate">{name}</p>
                          <p className="text-xs text-[var(--muted)] truncate">on {productName}</p>
                        </div>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={BadgeCheck}
              title="Reviews will appear here"
              description="Once buyers start sharing feedback on their purchases, you'll see it on the home page."
            />
          )}
        </Container>
      </section>

      {/* Recently Added */}
      <section className="py-16 sm:py-20 bg-white border-y border-[var(--border)]">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="Just added"
              title="Fresh from the shelf"
              description="New products recently published by creators."
              actions={<Link href="/products?sort=newest"><Button variant="ghost" className="text-[var(--primary)]">View all <ArrowRight size={16} /></Button></Link>}
            />
          </Reveal>
          {recentList.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {recentList.map((p, i) => (
                <Reveal key={p._id || p.id || p.slug} delay={i * 0.04}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          ) : (
            <EmptyState title="New arrivals will show up here" description="Recently published products will appear as soon as creators add them." />
          )}
        </Container>
      </section>

      {/* How It Works — numbered real sequence */}
      <section className="py-16 sm:py-20">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="How it works"
              title="From discovery to download"
              description="A simple flow for buyers and a clear path for creators."
            />
          </Reveal>
          <div className="relative grid gap-6 md:grid-cols-3">
            <div className="hidden md:block absolute top-5 left-[16%] right-[16%] h-px bg-[var(--border)]" aria-hidden="true" />
            {STEPS.map((item, i) => (
              <Reveal key={item.step} delay={i * 0.06} className="relative">
                <div className="surface-card p-6 h-full">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] bg-[var(--primary)] text-white font-[family-name:var(--font-heading)] text-sm font-bold">
                      {item.step}
                    </span>
                    {i < STEPS.length - 1 && <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#A2AAC4]">Next</span>}
                  </div>
                  <h3 className="heading-card text-xl mt-5">{item.title}</h3>
                  <p className="mt-3 text-sm text-[var(--muted)] leading-7">{item.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-10">
            <div className="rounded-[var(--radius-card)] bg-[var(--ink)] text-white p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <h3 className="heading-card text-2xl sm:text-3xl">Ready to sell your digital work?</h3>
                <p className="mt-2 text-white/75 max-w-xl">Apply as a seller, get approved by our team, and start reaching buyers who value quality.</p>
              </div>
              <Link href="/become-a-seller" className="shrink-0">
                <Button size="lg" className="bg-[var(--accent)] text-[var(--ink)] hover:bg-[#F2B82E]">
                  Become a seller
                </Button>
              </Link>
            </div>
          </Reveal>
        </Container>
      </section>
    </div>
  );
}
