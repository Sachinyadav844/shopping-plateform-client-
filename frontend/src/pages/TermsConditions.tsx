import SectionHeading from "@/components/SectionHeading";

const TermsConditions = () => (
  <div className="container mx-auto px-4 py-16 max-w-4xl">
    <SectionHeading title="Terms & Conditions" subtitle="Please read these terms carefully" />

    <div className="space-y-8 font-body text-muted-foreground leading-relaxed">
      <section>
        <h2 className="font-heading text-xl text-foreground mb-3">General</h2>
        <p>By accessing and using the Shree Jii Clothing website (shreejiiclothing.com), you agree to be bound by these Terms & Conditions. If you do not agree, please refrain from using our website.</p>
      </section>

      <section>
        <h2 className="font-heading text-xl text-foreground mb-3">Products & Pricing</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>All product prices are listed in Indian Rupees (₹) and include applicable taxes.</li>
          <li>We reserve the right to modify prices without prior notice.</li>
          <li>Product images are representative; slight color variations may occur due to screen settings.</li>
          <li>Product availability is subject to stock.</li>
        </ul>
      </section>

      <section>
        <h2 className="font-heading text-xl text-foreground mb-3">Orders & Payment</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>Placing an order constitutes an offer to purchase, which we may accept or decline.</li>
          <li>Payment must be made at the time of placing the order (except for COD).</li>
          <li>We accept UPI, Debit/Credit Cards, Wallets, and Cash on Delivery.</li>
          <li>All payments are processed securely through Razorpay.</li>
        </ul>
      </section>

      <section>
        <h2 className="font-heading text-xl text-foreground mb-3">Shipping & Delivery</h2>
        <p>Please refer to our <a href="/shipping-policy" className="text-secondary underline">Shipping Policy</a> for detailed information on delivery times and charges.</p>
      </section>

      <section>
        <h2 className="font-heading text-xl text-foreground mb-3">Returns & Refunds</h2>
        <p>Please refer to our <a href="/return-policy" className="text-secondary underline">Return & Refund Policy</a> for detailed information on returns and refund process.</p>
      </section>

      <section>
        <h2 className="font-heading text-xl text-foreground mb-3">Intellectual Property</h2>
        <p>All content on this website — including logos, images, text, designs, and product names — is the property of Shree Jii Clothing and is protected by Indian intellectual property laws. Unauthorized use is strictly prohibited.</p>
      </section>

      <section>
        <h2 className="font-heading text-xl text-foreground mb-3">Limitation of Liability</h2>
        <p>Shree Jii Clothing shall not be liable for any indirect, incidental, or consequential damages arising from the use of our website or products. Our liability is limited to the amount paid for the specific product in question.</p>
      </section>

      <section>
        <h2 className="font-heading text-xl text-foreground mb-3">Governing Law</h2>
        <p>These Terms & Conditions are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of courts in Jaipur, Rajasthan.</p>
      </section>

      <section>
        <h2 className="font-heading text-xl text-foreground mb-3">Contact</h2>
        <p>For any queries regarding these terms, contact us at support@shreejiiclothing.com</p>
      </section>
    </div>
  </div>
);

export default TermsConditions;
