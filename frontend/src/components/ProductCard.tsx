import { Link, useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import type { Product } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const wishlisted = isInWishlist(product.slug);
  const discount = product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const handleAddToCart = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    addToCart(product, product.sizes[0], 1);
    toast.success("Added to cart");
  };

  const handleBuyNow = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!user) {
      navigate("/login", { state: { from: `/product/${product.slug}?buyNow=true` } });
      return;
    }
    navigate(`/product/${product.slug}?buyNow=true`);
  };

  return (
    <div className="group bg-card rounded-lg border border-border overflow-hidden hover-gold-glow transition-all duration-300">
      <Link to={`/product/${product.slug}`} className="block relative aspect-[3/4] overflow-hidden bg-cream-dark">
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {discount > 0 && (
          <span className="absolute top-3 left-3 bg-primary text-primary-foreground text-xs font-body px-2 py-1 rounded">
            -{discount}%
          </span>
        )}
      </Link>

      <div className="p-4">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <p className="text-xs font-body uppercase tracking-wider text-muted-foreground mb-1">
              {product.category.replace("-", " & ")}
            </p>
            <Link to={`/product/${product.slug}`} className="font-heading text-lg text-foreground hover:text-secondary transition-colors line-clamp-1 block">
              {product.name}
            </Link>
          </div>
          <button
            className={`p-2 bg-background/80 backdrop-blur-sm rounded-full transition-opacity duration-300 ${wishlisted ? "opacity-100 text-primary" : "opacity-0 group-hover:opacity-100 text-foreground hover:text-primary"}`}
            onClick={(e) => {
              e.preventDefault();
              toggleWishlist(product.slug);
            }}
            aria-label="Toggle wishlist"
          >
            <Heart size={18} className={wishlisted ? "fill-primary" : ""} />
          </button>
        </div>

        <div className="flex items-center gap-2 mb-4">
          {product.discountPrice ? (
            <>
              <span className="font-heading text-lg text-secondary">₹{product.discountPrice.toLocaleString()}</span>
              <span className="text-sm text-muted-foreground line-through font-body">₹{product.price.toLocaleString()}</span>
            </>
          ) : (
            <span className="font-heading text-lg text-secondary">₹{product.price.toLocaleString()}</span>
          )}
        </div>

        <div className="space-y-3">
          <Button variant="default" className="w-full" onClick={handleAddToCart}>
            Add to Cart
          </Button>
          <Button variant="maroon" className="w-full" onClick={handleBuyNow}>
            Buy Now
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
