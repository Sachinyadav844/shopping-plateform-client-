import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import { Navigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Mail, ShoppingBag, LogOut, Heart, Package, Truck, CheckCircle, Clock, XCircle, ChevronRight, ExternalLink, Trash2 } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { products, getProductBySlug } from "@/data/products";

type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";
type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

interface OrderItem {
  id: string;
  product_name: string;
  product_slug: string;
  product_image: string | null;
  size: string;
  quantity: number;
  price: number;
}

interface Order {
  id: string;
  order_number: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  coupon_code: string | null;
  full_name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  tracking_number: string | null;
  tracking_url: string | null;
  created_at: string;
  order_items: OrderItem[];
}

const statusConfig: Record<OrderStatus, { label: string; icon: typeof Clock; color: string }> = {
  pending: { label: "Pending", icon: Clock, color: "bg-muted text-muted-foreground" },
  confirmed: { label: "Confirmed", icon: CheckCircle, color: "bg-secondary/20 text-secondary" },
  processing: { label: "Processing", icon: Package, color: "bg-secondary/20 text-secondary" },
  shipped: { label: "Shipped", icon: Truck, color: "bg-accent/20 text-accent-foreground" },
  delivered: { label: "Delivered", icon: CheckCircle, color: "bg-green-100 text-green-700" },
  cancelled: { label: "Cancelled", icon: XCircle, color: "bg-destructive/10 text-destructive" },
};

const trackingSteps: OrderStatus[] = ["confirmed", "processing", "shipped", "delivered"];

const MyAccount = () => {
  const { user, loading, signOut } = useAuth();
  const { wishlistSlugs, toggleWishlist } = useWishlist();
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"orders" | "wishlist">("orders");

  const { data: orders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ["my-orders", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data as unknown as Order[]) || [];
    },
    enabled: !!user,
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  const fullName = user.user_metadata?.full_name || "Customer";
  const email = user.email || "";
  const selected = orders.find((o) => o.id === selectedOrder);

  return (
    <div className="container mx-auto px-4 py-10">
      <SectionHeading title="My Account" subtitle="Manage your profile and orders" />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
        {/* Left sidebar */}
        <div className="space-y-4">
          <Card>
            <CardContent className="pt-6 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <User size={20} className="text-primary" />
                </div>
                <div>
                  <p className="font-heading text-sm text-foreground">{fullName}</p>
                  <p className="text-xs text-muted-foreground font-body">{email}</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground font-body">
                Member since {new Date(user.created_at).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
              </p>
            </CardContent>
          </Card>

          <Card
            className={`hover:border-secondary transition-colors cursor-pointer ${activeTab === "orders" ? "border-secondary" : ""}`}
            onClick={() => { setActiveTab("orders"); setSelectedOrder(null); }}
          >
            <CardContent className="pt-5 pb-5">
              <div className="flex items-center gap-3">
                <ShoppingBag size={18} className="text-secondary" />
                <span className="font-heading text-sm text-foreground">My Orders ({orders.length})</span>
              </div>
            </CardContent>
          </Card>

          <Card
            className={`hover:border-secondary transition-colors cursor-pointer ${activeTab === "wishlist" ? "border-secondary" : ""}`}
            onClick={() => setActiveTab("wishlist")}
          >
            <CardContent className="pt-5 pb-5">
              <div className="flex items-center gap-3">
                <Heart size={18} className="text-secondary" />
                <span className="font-heading text-sm text-foreground">Wishlist ({wishlistSlugs.length})</span>
              </div>
            </CardContent>
          </Card>

          <Button variant="outline" className="w-full" onClick={signOut}>
            <LogOut size={16} className="mr-2" /> Sign Out
          </Button>
        </div>

        {/* Main content */}
        <div className="lg:col-span-3">
          {activeTab === "wishlist" ? (
            <WishlistTab slugs={wishlistSlugs} onRemove={toggleWishlist} />
          ) : selectedOrder && selected ? (
            <OrderDetail order={selected} onBack={() => setSelectedOrder(null)} />
          ) : (
            <OrderList orders={orders} loading={ordersLoading} onSelect={setSelectedOrder} />
          )}
        </div>
      </div>
    </div>
  );
};

const OrderList = ({ orders, loading, onSelect }: { orders: Order[]; loading: boolean; onSelect: (id: string) => void }) => {
  if (loading) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-muted-foreground font-body">Loading orders...</p>
        </CardContent>
      </Card>
    );
  }

  if (orders.length === 0) {
    return (
      <Card>
        <CardContent className="py-16 text-center space-y-4">
          <ShoppingBag size={48} className="mx-auto text-muted-foreground" />
          <h3 className="font-heading text-xl text-foreground">No Orders Yet</h3>
          <p className="text-muted-foreground font-body text-sm">Start shopping to see your orders here.</p>
          <Link to="/shop">
            <Button variant="maroon">Browse Collection</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="font-heading text-xl text-foreground">Order History</h2>
      {orders.map((order) => {
        const cfg = statusConfig[order.status];
        const StatusIcon = cfg.icon;
        return (
          <Card key={order.id} className="cursor-pointer hover:border-secondary transition-colors" onClick={() => onSelect(order.id)}>
            <CardContent className="py-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="font-heading text-sm text-foreground">{order.order_number}</p>
                    <Badge variant="outline" className={`text-xs ${cfg.color} border-0`}>
                      <StatusIcon size={12} className="mr-1" />
                      {cfg.label}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground font-body">
                    {new Date(order.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    {" · "}
                    {order.order_items.length} item{order.order_items.length > 1 ? "s" : ""}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-heading text-secondary">₹{Number(order.total).toLocaleString()}</span>
                  <ChevronRight size={16} className="text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

const OrderDetail = ({ order, onBack }: { order: Order; onBack: () => void }) => {
  const cfg = statusConfig[order.status];
  const StatusIcon = cfg.icon;
  const currentStepIndex = trackingSteps.indexOf(order.status);

  return (
    <div className="space-y-6">
      <button onClick={onBack} className="text-sm text-muted-foreground hover:text-secondary font-body flex items-center gap-1 transition-colors">
        ← Back to Orders
      </button>

      {/* Order header */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle className="font-heading text-lg text-foreground">{order.order_number}</CardTitle>
              <p className="text-xs text-muted-foreground font-body mt-1">
                Placed on {new Date(order.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
              </p>
            </div>
            <Badge variant="outline" className={`text-sm ${cfg.color} border-0 px-3 py-1`}>
              <StatusIcon size={14} className="mr-1" />
              {cfg.label}
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {/* Tracking timeline */}
      {order.status !== "cancelled" && (
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-sm text-foreground">Order Tracking</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between relative">
              {/* Progress line */}
              <div className="absolute top-4 left-0 right-0 h-0.5 bg-border" />
              <div
                className="absolute top-4 left-0 h-0.5 bg-secondary transition-all duration-500"
                style={{ width: `${Math.max(0, currentStepIndex) / (trackingSteps.length - 1) * 100}%` }}
              />
              {trackingSteps.map((step, i) => {
                const stepCfg = statusConfig[step];
                const StepIcon = stepCfg.icon;
                const isActive = i <= currentStepIndex;
                return (
                  <div key={step} className="relative flex flex-col items-center z-10">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isActive ? "bg-secondary text-primary-foreground" : "bg-muted text-muted-foreground"} transition-colors`}>
                      <StepIcon size={14} />
                    </div>
                    <span className={`text-xs font-body mt-2 ${isActive ? "text-foreground" : "text-muted-foreground"}`}>
                      {stepCfg.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {order.tracking_number && (
              <div className="mt-6 p-3 bg-muted/50 rounded-lg flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-body">Tracking Number</p>
                  <p className="font-heading text-sm text-foreground">{order.tracking_number}</p>
                </div>
                {order.tracking_url && (
                  <a href={order.tracking_url} target="_blank" rel="noopener noreferrer" className="text-secondary hover:underline text-sm font-body flex items-center gap-1">
                    Track <ExternalLink size={12} />
                  </a>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Items */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-sm text-foreground">Items Ordered</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {order.order_items.map((item) => (
            <div key={item.id} className="flex items-center gap-4 py-2 border-b border-border last:border-0">
              {item.product_image && (
                <Link to={`/product/${item.product_slug}`} className="w-14 h-14 rounded overflow-hidden flex-shrink-0 bg-muted">
                  <img src={item.product_image} alt={item.product_name} className="w-full h-full object-cover" />
                </Link>
              )}
              <div className="flex-1 min-w-0">
                <Link to={`/product/${item.product_slug}`} className="font-heading text-sm text-foreground hover:text-secondary transition-colors">
                  {item.product_name}
                </Link>
                <p className="text-xs text-muted-foreground font-body">Size: {item.size} · Qty: {item.quantity}</p>
              </div>
              <span className="font-heading text-sm text-foreground">₹{(Number(item.price) * item.quantity).toLocaleString()}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Summary & Shipping */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-sm text-foreground">Payment Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 font-body text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="text-foreground">₹{Number(order.subtotal).toLocaleString()}</span>
            </div>
            {Number(order.discount) > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount{order.coupon_code ? ` (${order.coupon_code})` : ""}</span>
                <span>-₹{Number(order.discount).toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Shipping</span>
              <span className="text-foreground">{Number(order.shipping) === 0 ? "Free" : `₹${Number(order.shipping)}`}</span>
            </div>
            <div className="h-px bg-border" />
            <div className="flex justify-between font-heading text-base">
              <span className="text-foreground">Total</span>
              <span className="text-secondary">₹{Number(order.total).toLocaleString()}</span>
            </div>
            <p className="text-xs text-muted-foreground capitalize">Payment: {order.payment_method} · {order.payment_status}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-sm text-foreground">Shipping Address</CardTitle>
          </CardHeader>
          <CardContent className="font-body text-sm text-foreground space-y-1">
            <p className="font-medium">{order.full_name}</p>
            <p className="text-muted-foreground">{order.address}</p>
            <p className="text-muted-foreground">{order.city}, {order.state} - {order.pincode}</p>
            <p className="text-muted-foreground">{order.phone}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const WishlistTab = ({ slugs, onRemove }: { slugs: string[]; onRemove: (slug: string) => void }) => {
  const wishlistProducts = slugs.map((slug) => getProductBySlug(slug)).filter(Boolean);

  if (wishlistProducts.length === 0) {
    return (
      <Card>
        <CardContent className="py-16 text-center space-y-4">
          <Heart size={48} className="mx-auto text-muted-foreground" />
          <h3 className="font-heading text-xl text-foreground">Your Wishlist is Empty</h3>
          <p className="text-muted-foreground font-body text-sm">Save products you love to find them later.</p>
          <Link to="/shop">
            <Button variant="maroon">Browse Collection</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="font-heading text-xl text-foreground">My Wishlist</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {wishlistProducts.map((product) => product && (
          <Card key={product.slug} className="overflow-hidden">
            <CardContent className="p-0">
              <div className="flex gap-4">
                <Link to={`/product/${product.slug}`} className="w-24 h-28 flex-shrink-0 bg-muted overflow-hidden">
                  <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                </Link>
                <div className="flex-1 py-3 pr-3 flex flex-col justify-between">
                  <div>
                    <Link to={`/product/${product.slug}`} className="font-heading text-sm text-foreground hover:text-secondary transition-colors">
                      {product.name}
                    </Link>
                    <div className="flex items-center gap-2 mt-1">
                      {product.discountPrice ? (
                        <>
                          <span className="font-heading text-sm text-secondary">₹{product.discountPrice.toLocaleString()}</span>
                          <span className="text-xs text-muted-foreground line-through">₹{product.price.toLocaleString()}</span>
                        </>
                      ) : (
                        <span className="font-heading text-sm text-secondary">₹{product.price.toLocaleString()}</span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => onRemove(product.slug)}
                    className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1 transition-colors self-start"
                  >
                    <Trash2 size={12} /> Remove
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default MyAccount;
