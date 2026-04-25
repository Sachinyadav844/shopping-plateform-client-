import SectionHeading from "@/components/SectionHeading";
import { Truck, Clock, MapPin, IndianRupee } from "lucide-react";

const ShippingPolicy = () => (
  <div className="container mx-auto px-4 py-16 max-w-4xl">
    <SectionHeading title="Shipping Policy" subtitle="Everything you need to know about delivery" />

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-12">
      {[
        { icon: Truck, title: "Standard Delivery", desc: "3–7 business days across India" },
        { icon: IndianRupee, title: "Free Shipping", desc: "On orders above ₹1,999" },
        { icon: Clock, title: "Processing Time", desc: "1–2 business days" },
        { icon: MapPin, title: "Pan-India Delivery", desc: "We deliver to all pin codes" },
      ].map((item) => (
        <div key={item.title} className="flex items-start gap-4 p-6 bg-card rounded-lg border border-border">
          <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center shrink-0">
            <item.icon size={18} className="text-secondary" />
          </div>
          <div>
            <h3 className="font-heading text-foreground mb-1">{item.title}</h3>
            <p className="font-body text-sm text-muted-foreground">{item.desc}</p>
          </div>
        </div>
      ))}
    </div>

    <div className="space-y-6 font-body text-muted-foreground leading-relaxed">
      <section>
        <h2 className="font-heading text-xl text-foreground mb-3">Shipping Charges</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>Orders above ₹1,999: <strong className="text-foreground">Free Shipping</strong></li>
          <li>Orders below ₹1,999: Flat ₹99 shipping charge</li>
        </ul>
      </section>

      <section>
        <h2 className="font-heading text-xl text-foreground mb-3">Delivery Time</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>Metro cities: 3–5 business days</li>
          <li>Other cities & towns: 5–7 business days</li>
          <li>Remote areas: 7–10 business days</li>
        </ul>
      </section>

      <section>
        <h2 className="font-heading text-xl text-foreground mb-3">Order Tracking</h2>
        <p>Once your order is shipped, you'll receive a tracking number via email and SMS. You can also track your order from the "My Account" section.</p>
      </section>

      <section>
        <h2 className="font-heading text-xl text-foreground mb-3">Important Notes</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>Delivery times are estimates and may vary due to unforeseen circumstances.</li>
          <li>We currently ship only within India.</li>
          <li>For bulk orders, please contact us for special shipping arrangements.</li>
        </ul>
      </section>
    </div>
  </div>
);

export default ShippingPolicy;
