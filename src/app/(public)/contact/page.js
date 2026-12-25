import { Container, PageHeader } from "@/components/shared/container";
import { Mail, MessageSquare, Clock } from "lucide-react";
import { Reveal } from "@/components/shared/reveal";

export const metadata = { title: "Contact" };

const cards = [
  { icon: Mail, title: "Email", text: "support@pixelmart.example", note: "Replace with your real support email before launch." },
  { icon: MessageSquare, title: "Help topics", text: "Orders, downloads, seller applications, and product issues.", note: "Include order ID when contacting support." },
  { icon: Clock, title: "Response time", text: "We aim to respond within 1–2 business days.", note: "Urgent payment issues should include transaction details." },
];

export default function ContactPage() {
  return (
    <div className="pb-16 sm:pb-20">
      <PageHeader
        eyebrow="Contact"
        title="We're here to help."
        description="Have a question about a purchase, download, or seller account? Reach out and we'll point you in the right direction."
      />
      <Container className="py-14 sm:py-16">
        <div className="grid gap-5 md:grid-cols-3">
          {cards.map((c, i) => {
            const Icon = c.icon;
            return (
              <Reveal key={c.title} delay={i * 0.05}>
                <div className="surface-card p-6 h-full">
                  <div className="h-11 w-11 rounded-[var(--radius-control)] bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center">
                    <Icon size={20} />
                  </div>
                  <h2 className="heading-card text-lg mt-5">{c.title}</h2>
                  <p className="mt-2 text-sm font-medium text-[var(--ink)]">{c.text}</p>
                  <p className="mt-2 text-sm text-[var(--muted)] leading-7">{c.note}</p>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="mt-10">
          <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-tint)] p-6 sm:p-8">
            <h2 className="heading-card text-lg">Before you message</h2>
            <ul className="mt-4 space-y-2 text-sm text-[var(--muted)] list-disc pl-5 leading-7">
              <li>For order issues, include your order ID.</li>
              <li>For payment issues, include the transaction/session ID shown on the payment page.</li>
              <li>For product issues, include the product name and what you expected.</li>
            </ul>
          </div>
        </Reveal>
      </Container>
    </div>
  );
}
