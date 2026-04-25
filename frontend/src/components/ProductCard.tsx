import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import type { Product } from "@/data/products";
import { useWishlist } from "@/context/WishlistContext";

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const { toggleWishlist, isInWishlist } = useWishlist();
  const wishlisted = isInWishlist(product.slug);
  const discount = product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  return (
    <Link
      to={`/product/${product.slug}`}
      className="group block bg-card rounded-lg border border-border overflow-hidden hover-gold-glow transition-all duration-300"
    >
      {/* Image */}
      <div className="relative aspect-[3/4] overflow-hidden bg-cream-dark">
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
        <button
          className={`absolute top-3 right-3 p-2 bg-background/80 backdrop-blur-sm rounded-full transition-opacity duration-300 ${wishlisted ? "opacity-100 text-primary" : "opacity-0 group-hover:opacity-100 text-foreground hover:text-primary"}`}
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.slug);
          }}
        >
          <Heart size={18} className={wishlisted ? "fill-primary" : ""} />
        </button>
      </div>

      {/* Details */}
      <div className="p-4">
        <p className="text-xs font-body uppercase tracking-wider text-muted-foreground mb-1">
          {product.category.replace("-", " & ")}
        </p>
        <h3 className="font-heading text-lg text-foreground mb-2 line-clamp-1">
          {product.name}
        </h3>
        <div className="flex items-center gap-2">
          {product.discountPrice ? (
            <>
              <span className="font-heading text-lg text-secondary">₹{product.discountPrice.toLocaleString()}</span>
              <span className="text-sm text-muted-foreground line-through font-body">₹{product.price.toLocaleString()}</span>
            </>
          ) : (
            <span className="font-heading text-lg text-secondary">₹{product.price.toLocaleString()}</span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
