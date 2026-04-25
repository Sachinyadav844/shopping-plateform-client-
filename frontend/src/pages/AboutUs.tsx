import SectionHeading from "@/components/SectionHeading";
import TrustBadges from "@/components/TrustBadges";

const AboutUs = () => (
  <div>
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <SectionHeading title="About Us" subtitle="Our Story, Mission & Vision" />

      <div className="space-y-8 font-body text-muted-foreground leading-relaxed">
        <section>
          <h2 className="font-heading text-2xl text-foreground mb-4">Our Story</h2>
          <p>
            Shree Jii Clothing was born from a deep love for Indian heritage and a passion for men's fashion. What started as a small family endeavor has grown into a brand trusted by thousands of gentlemen across India. We believe that every man deserves to wear clothing that reflects tradition, quality, and modern sophistication.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-2xl text-foreground mb-4">Our Mission</h2>
          <p>
            To provide premium-quality men's clothing that blends traditional Indian craftsmanship with contemporary style — at prices that are accessible to all. We are committed to using quality fabrics, ethical manufacturing practices, and delivering an exceptional shopping experience.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-2xl text-foreground mb-4">Our Vision</h2>
          <p>
            To become India's most trusted men's clothing brand — known for quality, style, and customer satisfaction. We envision a future where every Indian gentleman finds his perfect outfit with Shree Jii Clothing.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-2xl text-foreground mb-4">Why Choose Us?</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>Premium quality fabrics sourced from the best mills</li>
            <li>Designs inspired by Indian heritage with a modern twist</li>
            <li>Affordable pricing without compromising on quality</li>
            <li>Fast delivery across India (3–7 business days)</li>
            <li>Easy 7-day return policy</li>
            <li>Secure payment options including UPI, Cards & COD</li>
          </ul>
        </section>
      </div>
    </div>
    <TrustBadges />
  </div>
);

export default AboutUs;
