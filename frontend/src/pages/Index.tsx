import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import SectionHeading from "@/components/SectionHeading";
import ProductCard from "@/components/ProductCard";
import TrustBadges from "@/components/TrustBadges";
import SEOHead from "@/components/SEOHead";
import { getFeaturedProducts, getBestSellers, getNewArrivals } from "@/data/products";
import heroBanner from "@/assets/hero-banner.jpg";
import categoryTshirts from "@/assets/category-tshirts.jpg";
import categoryShirts from "@/assets/category-shirts.jpg";
import categoryJeans from "@/assets/category-jeans.jpg";
import { ArrowRight, Star } from "lucide-react";
import { useState } from "react";

const categories = [
  { name: "T-Shirts", slug: "t-shirts", image: categoryTshirts },
  { name: "Shirts", slug: "shirts", image: categoryShirts },
  { name: "Jeans & Cargo", slug: "jeans-cargo", image: categoryJeans },
];

const testimonials = [
  { name: "Rajesh Sharma", text: "The quality of Shree Jii shirts is unmatched. I feel like royalty every time I wear them.", rating: 5 },
  { name: "Amit Patel", text: "Best men's clothing brand I've come across. The fabric quality and stitching are premium.", rating: 5 },
  { name: "Vikram Singh", text: "Their cargo pants are incredibly comfortable and stylish. Already ordered my third pair!", rating: 4 },
];

const Index = () => {
  const featured = getFeaturedProducts();
  const bestSellers = getBestSellers();
  const newArrivals = getNewArrivals();
  const [email, setEmail] = useState("");

  return (
    <div>
      <SEOHead
        title="Premium Men's Clothing"
        description="Shop premium men's T-shirts, shirts, jeans & cargo at Shree Jii Clothing. Indian heritage meets modern style. Free shipping over ₹1999."
        canonical="https://shreejiclothing.com/"
      />
      {/* Hero Section */}
      <section className="relative min-h-[80vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroBanner} alt="Shree Jii Clothing Collection" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/70 via-foreground/40 to-transparent" />
        </div>
        <div className="relative container mx-auto px-4 py-20">
          <div className="max-w-xl animate-fade-in">
            <p className="text-secondary font-body tracking-[0.3em] uppercase text-sm mb-4">
              Premium Men's Collection
            </p>
            <h1 className="font-heading text-5xl md:text-6xl lg:text-7xl text-primary-foreground leading-tight mb-6">
              Wear Tradition
              <br />
              <span className="text-gold-gradient">With Royalty</span>
            </h1>
            <p className="text-primary-foreground/80 font-body text-lg mb-8 max-w-md">
              Discover our curated collection of premium men's clothing, inspired by Indian heritage and crafted for the modern gentleman.
            </p>
            <Link to="/products">
              <Button variant="hero" size="lg" className="text-base px-10 py-6">
                Explore Collection <ArrowRight className="ml-2" size={18} />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <TrustBadges />

      {/* Shop by Category */}
      <section className="py-20 container mx-auto px-4">
        <SectionHeading title="Shop by Category" subtitle="Find your perfect style" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              to={`/shop?category=${cat.slug}`}
              className="group relative aspect-[3/4] rounded-lg overflow-hidden border-2 border-transparent hover:border-secondary hover-gold-glow transition-all duration-300"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <h3 className="font-heading text-2xl text-primary-foreground">{cat.name}</h3>
                <p className="text-primary-foreground/70 font-body text-sm flex items-center gap-1 mt-1">
                  Shop Now <ArrowRight size={14} />
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <SectionHeading title="Featured Collection" subtitle="Handpicked for the discerning gentleman" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <div className="text-center mt-10">
            <Link to="/shop">
              <Button variant="gold-outline" size="lg">View All Products</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="py-20 container mx-auto px-4">
        <SectionHeading title="New Arrivals" subtitle="Just dropped — be the first to own" />
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Best Sellers */}
      <section className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <SectionHeading title="Best Sellers" subtitle="Loved by thousands across India" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 container mx-auto px-4">
        <SectionHeading title="What Our Customers Say" subtitle="Trusted by gentlemen across the nation" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, i) => (
            <div key={i} className="bg-card p-8 rounded-lg border border-border text-center">
              <div className="flex justify-center gap-1 mb-4">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <Star key={j} size={18} className="fill-secondary text-secondary" />
                ))}
              </div>
              <p className="font-body text-muted-foreground italic mb-4">"{t.text}"</p>
              <p className="font-heading text-foreground">{t.name}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-20 bg-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-heading text-3xl md:text-4xl text-primary-foreground mb-4">
            Join the <span className="text-secondary">Royal Circle</span>
          </h2>
          <p className="text-primary-foreground/70 font-body mb-8 max-w-md mx-auto">
            Subscribe for exclusive drops, early access, and members-only discounts.
          </p>
          <form
            onSubmit={(e) => { e.preventDefault(); setEmail(""); }}
            className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-lg bg-primary-foreground/10 border border-secondary/30 text-primary-foreground placeholder:text-primary-foreground/40 font-body focus:outline-none focus:border-secondary"
              required
            />
            <Button variant="hero" type="submit" className="px-8 py-3">
              Subscribe
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
};

export default Index;
