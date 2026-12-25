import { Container, PageHeader } from "@/components/shared/container";

export const metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <div className="pb-16 sm:pb-20">
      <PageHeader
        eyebrow="Legal"
        title="Terms of Service"
        description={`Last updated: ${new Date().getFullYear()}`}
      />
      <Container className="py-12 sm:py-16">
        <div className="surface-card p-7 sm:p-10 max-w-3xl">
          <div className="prose-lite">
            <p>By using PixelMart, you agree to these terms. Please read them carefully.</p>
            <h2>Accounts</h2>
            <p>You are responsible for maintaining the security of your account and for activity that happens under it. Provide accurate information and keep your credentials safe.</p>
            <h2>Buying products</h2>
            <p>When you purchase a digital product, you receive a license to use it according to the product&apos;s terms. Purchases are processed through Stripe. Access to downloads is provided after payment is confirmed.</p>
            <h2>Selling products</h2>
            <p>Sellers must own or have the rights to the products they upload. Products are subject to review and approval. PixelMart may remove or reject products that violate these terms or applicable laws.</p>
            <h2>Prohibited use</h2>
            <ul>
              <li>Do not upload illegal, infringing, or harmful content.</li>
              <li>Do not attempt to bypass security, payments, or access controls.</li>
              <li>Do not misuse reviews, accounts, or the marketplace.</li>
            </ul>
            <h2>Refunds and issues</h2>
            <p>If you have an issue with a purchase, contact support. Refunds, when applicable, are handled according to the situation and platform policy.</p>
            <h2>Changes</h2>
            <p>We may update these terms from time to time. Continued use of PixelMart after changes means you accept the updated terms.</p>
            <h2>Contact</h2>
            <p>Questions? Email <a href="mailto:support@pixelmart.shop">support@pixelmart.shop</a>.</p>
          </div>
        </div>
      </Container>
    </div>
  );
}
