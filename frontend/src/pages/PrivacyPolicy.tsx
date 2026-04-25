import SectionHeading from "@/components/SectionHeading";

const PrivacyPolicy = () => (
  <div className="container mx-auto px-4 py-16 max-w-4xl">
    <SectionHeading title="Privacy Policy" subtitle="Your privacy matters to us" />

    <div className="space-y-8 font-body text-muted-foreground leading-relaxed">
      <section>
        <h2 className="font-heading text-xl text-foreground mb-3">Information We Collect</h2>
        <p>When you visit our website or make a purchase, we collect certain information, including:</p>
        <ul className="list-disc pl-6 space-y-2 mt-2">
          <li><strong className="text-foreground">Personal Information:</strong> Name, email, phone number, shipping address</li>
          <li><strong className="text-foreground">Payment Information:</strong> Processed securely through Razorpay (we do not store card details)</li>
          <li><strong className="text-foreground">Usage Data:</strong> Browser type, pages visited, time spent on site</li>
          <li><strong className="text-foreground">Cookies:</strong> For improving user experience and analytics</li>
        </ul>
      </section>

      <section>
        <h2 className="font-heading text-xl text-foreground mb-3">How We Use Your Information</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>To process and fulfill your orders</li>
          <li>To send order updates and tracking information</li>
          <li>To improve our website and services</li>
          <li>To send promotional offers (only with your consent)</li>
          <li>To comply with legal obligations</li>
        </ul>
      </section>

      <section>
        <h2 className="font-heading text-xl text-foreground mb-3">Data Security</h2>
        <p>We implement industry-standard security measures including SSL encryption to protect your personal information. Payment processing is handled by Razorpay, a PCI-DSS compliant payment gateway.</p>
      </section>

      <section>
        <h2 className="font-heading text-xl text-foreground mb-3">Third-Party Sharing</h2>
        <p>We do not sell, trade, or rent your personal information. We may share your data only with:</p>
        <ul className="list-disc pl-6 space-y-2 mt-2">
          <li>Payment processors (Razorpay) for transaction processing</li>
          <li>Shipping partners for order delivery</li>
          <li>Analytics tools for website improvement</li>
        </ul>
      </section>

      <section>
        <h2 className="font-heading text-xl text-foreground mb-3">Your Rights</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>Access, update, or delete your personal information</li>
          <li>Opt out of marketing communications</li>
          <li>Request a copy of your data</li>
        </ul>
        <p className="mt-2">To exercise any of these rights, contact us at support@shreejiiclothing.com</p>
      </section>

      <section>
        <h2 className="font-heading text-xl text-foreground mb-3">Contact</h2>
        <p>For privacy-related queries, email us at support@shreejiiclothing.com</p>
      </section>
    </div>
  </div>
);

export default PrivacyPolicy;
