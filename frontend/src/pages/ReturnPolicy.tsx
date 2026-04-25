import SectionHeading from "@/components/SectionHeading";
import { RotateCcw, CheckCircle, XCircle, AlertTriangle } from "lucide-react";

const ReturnPolicy = () => (
  <div className="container mx-auto px-4 py-16 max-w-4xl">
    <SectionHeading title="Return & Refund Policy" subtitle="Hassle-free returns within 7 days" />

    <div className="bg-secondary/10 border border-secondary/30 rounded-lg p-6 mb-12 flex items-start gap-4">
      <RotateCcw size={24} className="text-secondary shrink-0 mt-1" />
      <div>
        <h3 className="font-heading text-lg text-foreground mb-1">7-Day Easy Returns</h3>
        <p className="font-body text-sm text-muted-foreground">
          Not satisfied? Return your order within 7 days of delivery for a full refund or exchange. No questions asked.
        </p>
      </div>
    </div>

    <div className="space-y-8 font-body text-muted-foreground leading-relaxed">
      <section>
        <h2 className="font-heading text-xl text-foreground mb-3 flex items-center gap-2">
          <CheckCircle size={20} className="text-secondary" /> Eligible for Return
        </h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>Product received in damaged or defective condition</li>
          <li>Wrong product or size delivered</li>
          <li>Product significantly different from the description</li>
          <li>Unused product with original tags and packaging intact</li>
        </ul>
      </section>

      <section>
        <h2 className="font-heading text-xl text-foreground mb-3 flex items-center gap-2">
          <XCircle size={20} className="text-destructive" /> Not Eligible for Return
        </h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>Products that have been used, washed, or altered</li>
          <li>Products without original tags and packaging</li>
          <li>Innerwear and undergarments (for hygiene reasons)</li>
          <li>Products returned after 7 days of delivery</li>
        </ul>
      </section>

      <section>
        <h2 className="font-heading text-xl text-foreground mb-3 flex items-center gap-2">
          <AlertTriangle size={20} className="text-secondary" /> Return Process
        </h2>
        <ol className="list-decimal pl-6 space-y-2">
          <li>Go to "My Account" → "Orders" and select the order you want to return.</li>
          <li>Contact us via email or WhatsApp with your order number and reason for return.</li>
          <li>We'll arrange a pickup or provide you with a return shipping label.</li>
          <li>Once we receive and inspect the product, your refund will be processed within 5–7 business days.</li>
        </ol>
      </section>

      <section>
        <h2 className="font-heading text-xl text-foreground mb-3">Refund Policy</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>Refunds are processed to the original payment method.</li>
          <li>COD orders are refunded via bank transfer (NEFT/IMPS).</li>
          <li>Refund processing takes 5–7 business days after the returned product is inspected.</li>
          <li>Shipping charges are non-refundable.</li>
        </ul>
      </section>
    </div>
  </div>
);

export default ReturnPolicy;
