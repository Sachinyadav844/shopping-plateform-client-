import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import SectionHeading from "../components/SectionHeading";

const Cart = () => {
  const { items, updateQuantity, removeFromCart, totalPrice, totalItems } = useCart();
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!user) {
      // Redirect to login if not authenticated
      navigate("/login", { state: { from: "/cart" } });
    } else {
      // Redirect to checkout if authenticated
      navigate("/checkout");
    }
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <ShoppingBag size={64} className="mx-auto text-muted-foreground mb-6" />
        <h1 className="font-heading text-3xl text-foreground mb-4">Your Cart is Empty</h1>
        <p className="font-body text-muted-foreground mb-8">Discover our premium collection and add your favorites.</p>
        <Link to="/products">
          <Button variant="hero" size="lg">Start Shopping</Button>
        </Link>
      </div>
    );
  }

  const shipping = totalPrice > 1999 ? 0 : 99;
  const grandTotal = totalPrice + shipping;

  return (
    <div className="container mx-auto px-4 py-10">
      <SectionHeading title="Shopping Cart" subtitle={`${totalItems} item${totalItems > 1 ? "s" : ""} in your cart`} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => {
            const price = item.product.discountPrice || item.product.price;
            return (
              <div
                key={`${item.product.id}-${item.size}`}
                className="flex gap-4 bg-card p-4 rounded-lg border border-border"
              >
                <Link to={`/product/${item.product.slug}`} className="w-24 h-32 rounded overflow-hidden flex-shrink-0">
                  <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/product/${item.product.slug}`}>
                    <h3 className="font-heading text-lg text-foreground hover:text-secondary transition-colors">{item.product.name}</h3>
                  </Link>
                  <p className="text-sm font-body text-muted-foreground">Size: {item.size}</p>
                  <p className="font-heading text-secondary mt-1">₹{price.toLocaleString()}</p>

                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.product.id, item.size, item.quantity - 1)}
                        className="w-8 h-8 border border-border rounded flex items-center justify-center hover:border-secondary transition-colors"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="font-body w-8 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product.id, item.size, item.quantity + 1)}
                        className="w-8 h-8 border border-border rounded flex items-center justify-center hover:border-secondary transition-colors"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.product.id, item.size)}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary */}
        <div className="bg-card p-6 rounded-lg border border-border h-fit sticky top-24">
          <h3 className="font-heading text-xl text-foreground mb-6">Order Summary</h3>

          <div className="space-y-3 font-body text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="text-foreground">₹{totalPrice.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Shipping</span>
              <span className="text-foreground">{shipping === 0 ? "Free" : `₹${shipping}`}</span>
            </div>
            {shipping > 0 && (
              <p className="text-xs text-secondary">Free shipping on orders above ₹1,999</p>
            )}
            <div className="h-px bg-border my-4" />
            <div className="flex justify-between font-heading text-lg">
              <span className="text-foreground">Total</span>
              <span className="text-secondary">₹{grandTotal.toLocaleString()}</span>
            </div>
          </div>

          <Button 
            variant="maroon" 
            className="w-full mt-6 py-6 text-base"
            onClick={handleCheckout}
            disabled={loading}
          >
            {loading ? "Loading..." : "Proceed to Checkout"}
          </Button>

          <Link to="/shop" className="block text-center mt-4">
            <Button variant="ghost" className="text-muted-foreground hover:text-secondary">
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Cart;
