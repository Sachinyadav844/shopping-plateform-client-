import { useParams, Link, useLocation, useNavigate } from "react-router-dom";
import { getProductBySlug, products } from "../data/products";
import { useCart } from "../context/CartContext";
import { Button } from "../components/ui/button";
import ProductCard from "../components/ProductCard";
import SectionHeading from "../components/SectionHeading";
import TrustBadges from "../components/TrustBadges";
import SEOHead from "../components/SEOHead";
import { Star, Minus, Plus, ShoppingBag, ArrowLeft, Heart } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useWishlist } from "../context/WishlistContext";
import ProductReviews from "../components/ProductReviews";
import { useAuth } from "../context/AuthContext";

const ProductDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const product = getProductBySlug(slug || "");
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { user } = useAuth();
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const wishlisted = product ? isInWishlist(product.slug) : false;

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="font-heading text-3xl text-foreground mb-4">Product Not Found</h1>
        <Link to="/shop">
          <Button variant="gold-outline">Back to Shop</Button>
        </Link>
      </div>
    );
  }

  const discount = product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  const query = new URLSearchParams(location.search);
  const buyNowMode = query.get("buyNow") === "true";

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast.error("Please select a size");
      return;
    }
    addToCart(product, selectedSize, quantity);
    toast.success(`${product.name} added to cart`);
  };

  const handleBuyNow = () => {
    if (!selectedSize) {
      toast.error("Please select a size");
      return;
    }
    if (!user) {
      navigate("/login", { state: { from: location.pathname + location.search } });
      return;
    }
    addToCart(product, selectedSize, quantity);
    navigate("/checkout", { state: { fromProduct: product.slug, buyNow: true } });
  };

  return (
    <div>
      <SEOHead
        title={product.name}
        description={`Buy ${product.name} at ₹${(product.discountPrice || product.price).toLocaleString()}. ${product.description.slice(0, 100)}`}
      />
      <div className="container mx-auto px-4 py-8">
        <Link to="/shop" className="inline-flex items-center gap-2 text-muted-foreground hover:text-secondary font-body text-sm mb-8 transition-colors">
          <ArrowLeft size={16} /> Back to Shop
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
          <div className="aspect-[3/4] rounded-lg overflow-hidden bg-card border border-border">
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
            />
          </div>

          <div className="flex flex-col justify-center">
            <p className="text-xs font-body uppercase tracking-[0.2em] text-muted-foreground mb-2">
              {product.category.replace("-", " & ")}
            </p>
            <h1 className="font-heading text-3xl md:text-4xl text-foreground mb-4">{product.name}</h1>

            <div className="flex items-center gap-2 mb-6">
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={16} className={i < Math.floor(product.rating) ? "fill-secondary text-secondary" : "text-border"} />
                ))}
              </div>
              <span className="text-sm font-body text-muted-foreground">
                {product.rating} ({product.reviewCount} reviews)
              </span>
            </div>

            <div className="flex items-baseline gap-3 mb-6">
              {product.discountPrice ? (
                <>
                  <span className="font-heading text-3xl text-secondary">₹{product.discountPrice.toLocaleString()}</span>
                  <span className="font-body text-lg text-muted-foreground line-through">₹{product.price.toLocaleString()}</span>
                  <span className="text-sm bg-primary text-primary-foreground px-2 py-0.5 rounded font-body">
                    {discount}% OFF
                  </span>
                </>
              ) : (
                <span className="font-heading text-3xl text-secondary">₹{product.price.toLocaleString()}</span>
              )}
            </div>

            <div className="h-px bg-secondary/30 mb-6" />
            <p className="font-body text-muted-foreground leading-relaxed mb-6">{product.description}</p>

            <div className="mb-6">
              <p className="font-body text-sm text-foreground mb-3 font-bold uppercase tracking-wider">Select Size</p>
              <div className="flex gap-3 flex-wrap">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`w-12 h-12 border-2 rounded font-body text-sm transition-all duration-200 ${
                      selectedSize === size
                        ? "border-secondary bg-secondary text-secondary-foreground"
                        : "border-border text-foreground hover:border-secondary"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-8">
              <p className="font-body text-sm text-foreground mb-3 font-bold uppercase tracking-wider">Quantity</p>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 border border-border rounded flex items-center justify-center hover:border-secondary transition-colors"
                >
                  <Minus size={16} />
                </button>
                <span className="font-body text-lg w-8 text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 border border-border rounded flex items-center justify-center hover:border-secondary transition-colors"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3">
              <Button variant="maroon" size="lg" className="flex-1 py-6 text-base" onClick={handleBuyNow}>
                <ShoppingBag className="mr-2" size={20} /> Buy Now
              </Button>
              <Button variant="default" size="lg" className="flex-1 py-6 text-base" onClick={handleAddToCart}>
                Add to Cart
              </Button>
            </div>

            <div className="mt-8 p-6 bg-card rounded-lg border border-border">
              <h3 className="font-heading text-lg text-foreground mb-2">Fabric Details</h3>
              <p className="font-body text-sm text-muted-foreground">{product.fabricDetails}</p>
            </div>
          </div>
        </div>

        <div className="mt-12">
          <TrustBadges variant="vertical" className="p-6 bg-card rounded-lg border border-border" />
        </div>

        <ProductReviews productSlug={product.slug} />

        {related.length > 0 && (
          <section className="py-20">
            <SectionHeading title="You May Also Like" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
