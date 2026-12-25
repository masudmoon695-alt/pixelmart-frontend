import { Container, PageHeader } from "@/components/shared/container";

export const metadata = { title: "Privacy Policy" };

export default function PrivacyPolicyPage() {
  return (
    <div className="pb-16 sm:pb-20">
      <PageHeader
        eyebrow="Legal"
        title="Privacy Policy"
        description={`Last updated: ${new Date().getFullYear()}`}
      />
      <Container className="py-12 sm:py-16">
        <div className="surface-card p-7 sm:p-10 max-w-3xl">
          <div className="prose-lite">
            <p>PixelMart respects your privacy. This policy explains what information we collect, how we use it, and the choices you have.</p>
            <h2>Information we collect</h2>
            <p>When you create an account or use PixelMart, we may collect information such as your name, email address, profile photo, and account activity. When you make a purchase, payment is processed by Stripe; we do not store your full card details.</p>
            <h2>How we use information</h2>
            <ul>
              <li>To provide and maintain your account, purchases, and downloads.</li>
              <li>To process seller applications and manage marketplace operations.</li>
              <li>To communicate about orders, support requests, and important service updates.</li>
              <li>To improve the safety and reliability of the platform.</li>
            </ul>
            <h2>Sharing</h2>
            <p>We share information only when necessary to operate the service (for example, with payment processors) or when required by law. We do not sell your personal information.</p>
            <h2>Data security</h2>
            <p>We take reasonable measures to protect your information. No method of transmission or storage is completely secure, so we encourage you to use a strong password and keep your account credentials private.</p>
            <h2>Your choices</h2>
            <p>You can update your profile information from your account. If you need help with your data, contact us at <a href="mailto:support@pixelmart.shop">support@pixelmart.shop</a>.</p>
            <h2>Contact</h2>
            <p>Questions about this policy? Email <a href="mailto:support@pixelmart.shop">support@pixelmart.shop</a>.</p>
          </div>
        </div>
      </Container>
    </div>
  );
}
