import { useEffect, useState } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import SectionHeading from "@/components/SectionHeading";
import SEOHead from "@/components/SEOHead";
import { CheckCircle2, Package, Truck, MapPin, Clock } from "lucide-react";

interface OrderData {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  status: string;
  created_at: string;
  items?: any[];
}

const OrderConfirmation = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [order, setOrder] = useState<OrderData | null>(null);
  const [orderItems, setOrderItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const orderId = searchParams.get("order_id");

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    const fetchOrder = async () => {
      try {
        if (orderId) {
          // Fetch specific order by ID
          const { data, error } = await supabase
            .from("orders")
            .select("*")
            .eq("id", orderId)
            .eq("user_id", user.id)
            .single();

          if (error) throw error;
          setOrder(data);

          // Fetch order items
          const { data: items, error: itemsError } = await supabase
            .from("order_items")
            .select("*")
            .eq("order_id", orderId);

          if (itemsError) throw itemsError;
          setOrderItems(items || []);
        } else {
          // Fetch the latest order for the user
          const { data, error } = await supabase
            .from("orders")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(1)
            .single();

          if (error) throw error;
          setOrder(data);

          // Fetch order items
          const { data: items, error: itemsError } = await supabase
            .from("order_items")
            .select("*")
            .eq("order_id", data.id);

          if (itemsError) throw itemsError;
          setOrderItems(items || []);
        }
      } catch (error) {
        console.error("Failed to fetch order:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [user, orderId, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-secondary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="font-heading text-3xl text-foreground mb-4">Order Not Found</h1>
        <p className="font-body text-muted-foreground mb-8">We couldn't find your order details.</p>
        <Link to="/account">
          <Button variant="hero" size="lg">Go to My Account</Button>
        </Link>
      </div>
    );
  }

  const formattedDate = new Date(order.created_at).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const estimatedDelivery = new Date(new Date(order.created_at).getTime() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div>
      <SEOHead title="Order Confirmation" description="Your order has been confirmed. Track your delivery here." />
      <div className="container mx-auto px-4 py-10">
        <SectionHeading title="Order Confirmed! 🎉" subtitle="Thank you for your purchase" />

        {/* Success Banner */}
        <div className="max-w-2xl mx-auto mb-10 p-6 bg-green-50 border border-green-200 rounded-lg text-center">
          <CheckCircle2 className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <h2 className="font-heading text-2xl text-green-900 mb-2">Order Placed Successfully</h2>
          <p className="font-body text-green-700">We've received your order and we're getting it ready!</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Number & Date */}
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg text-foreground">Order Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-body text-muted-foreground uppercase mb-1">Order Number</p>
                    <p className="font-heading text-lg text-secondary">#{order.id.slice(0, 8).toUpperCase()}</p>
                  </div>
                  <div>
                    <p className="text-xs font-body text-muted-foreground uppercase mb-1">Order Date</p>
                    <p className="font-body text-foreground">{formattedDate}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Order Status Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg text-foreground">Order Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-full bg-secondary text-white flex items-center justify-center">
                        <CheckCircle2 size={20} />
                      </div>
                      <div className="w-0.5 h-12 bg-border mt-2" />
                    </div>
                    <div className="pb-4">
                      <h4 className="font-heading text-foreground">Order Confirmed</h4>
                      <p className="text-sm font-body text-muted-foreground">Your order has been placed</p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-full bg-border text-muted-foreground flex items-center justify-center">
                        <Package size={20} />
                      </div>
                      <div className="w-0.5 h-12 bg-border mt-2" />
                    </div>
                    <div className="pb-4">
                      <h4 className="font-heading text-foreground">Processing</h4>
                      <p className="text-sm font-body text-muted-foreground">We're preparing your items</p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-full bg-border text-muted-foreground flex items-center justify-center">
                        <Truck size={20} />
                      </div>
                      <div className="w-0.5 h-12 bg-border mt-2" />
                    </div>
                    <div className="pb-4">
                      <h4 className="font-heading text-foreground">In Transit</h4>
                      <p className="text-sm font-body text-muted-foreground">On its way to you</p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-full bg-border text-muted-foreground flex items-center justify-center">
                        <CheckCircle2 size={20} />
                      </div>
                    </div>
                    <div>
                      <h4 className="font-heading text-foreground">Delivered</h4>
                      <p className="text-sm font-body text-muted-foreground">Estimated {estimatedDelivery}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Order Items */}
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg text-foreground">Order Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {orderItems.map((item, index) => (
                    <div key={index} className="flex gap-4 pb-4 border-b border-border last:border-0 last:pb-0">
                      <img
                        src={item.product_image || "placeholder.jpg"}
                        alt={item.product_name}
                        className="w-20 h-24 object-cover rounded"
                      />
                      <div className="flex-1">
                        <h4 className="font-heading text-foreground">{item.product_name}</h4>
                        <p className="text-sm font-body text-muted-foreground">Size: {item.size}</p>
                        <div className="flex justify-between items-center mt-2">
                          <p className="text-sm font-body text-muted-foreground">Qty: {item.quantity}</p>
                          <p className="font-heading text-secondary">₹{(item.price * item.quantity).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Shipping Address */}
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg text-foreground flex items-center gap-2">
                  <MapPin size={20} />
                  Shipping Address
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="font-heading text-foreground">{order.full_name}</p>
                  <p className="font-body text-foreground">{order.address}</p>
                  <p className="font-body text-foreground">
                    {order.city}, {order.state} {order.pincode}
                  </p>
                  <p className="font-body text-muted-foreground">Phone: {order.phone}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Order Summary */}
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle className="font-heading text-lg text-foreground">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3 pb-4 border-b border-border">
                  <div className="flex justify-between font-body text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="text-foreground">₹{order.subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between font-body text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className="text-foreground">{order.shipping === 0 ? "Free" : `₹${order.shipping}`}</span>
                  </div>
                  {order.discount > 0 && (
                    <div className="flex justify-between font-body text-sm">
                      <span className="text-muted-foreground">Discount</span>
                      <span className="text-secondary">-₹{order.discount.toLocaleString()}</span>
                    </div>
                  )}
                </div>
                <div className="flex justify-between font-heading text-lg">
                  <span className="text-foreground">Total</span>
                  <span className="text-secondary">₹{order.total.toLocaleString()}</span>
                </div>

                <div className="mt-6 p-3 bg-secondary/10 rounded border border-secondary/30">
                  <div className="flex items-start gap-2">
                    <Clock size={16} className="text-secondary mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-heading text-secondary uppercase">Estimated Delivery</p>
                      <p className="text-sm font-body text-foreground">{estimatedDelivery}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="space-y-3">
              <Link to="/account" className="block">
                <Button variant="hero" className="w-full">
                  View All Orders
                </Button>
              </Link>
              <Link to="/shop" className="block">
                <Button variant="ghost" className="w-full">
                  Continue Shopping
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
