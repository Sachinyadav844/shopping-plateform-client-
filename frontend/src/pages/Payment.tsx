import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import SectionHeading from "@/components/SectionHeading";
import TrustBadges from "@/components/TrustBadges";
import SEOHead from "@/components/SEOHead";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, ShieldCheck, ShoppingBag } from "lucide-react";

interface CheckoutDraft {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  notes: string;
  coupon: string;
  discount: number;
  shipping: number;
  grandTotal: number;
}

const Payment = () => {
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [draft, setDraft] = useState<CheckoutDraft | null>(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate("/login", { state: { from: "/payment" } });
      return;
    }

    const draftJson = sessionStorage.getItem("checkoutDraft");
    if (!draftJson) {
      navigate("/checkout");
      return;
    }

    try {
      const savedDraft = JSON.parse(draftJson) as CheckoutDraft;
      setDraft(savedDraft);
    } catch (error) {
      console.error("Invalid checkout draft", error);
      navigate("/checkout");
    }
  }, [navigate, user]);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const orderTotal = draft?.grandTotal ?? 0;
  const amountString = useMemo(() => `₹${orderTotal.toLocaleString()}`, [orderTotal]);

  const saveOrder = async (paymentInfo: Record<string, string>) => {
    if (!user || !draft) {
      throw new Error("Login and checkout data are required");
    }

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        user_id: user.id,
        order_number: `SJ-${Date.now()}`,
        status: "confirmed",
        payment_status: "paid",
        payment_method: "razorpay",
        payment_reference: paymentInfo.razorpay_payment_id,
        subtotal: totalPrice,
        discount: draft.discount,
        shipping: draft.shipping,
        total: orderTotal,
        coupon_code: draft.coupon || null,
        full_name: draft.fullName,
        email: draft.email,
        phone: draft.phone,
        address: draft.address,
        city: draft.city,
        state: draft.state,
        pincode: draft.pincode,
        notes: draft.notes || null,
      })
      .select("id")
      .single();

    if (orderError || !order) {
      throw new Error(orderError?.message || "Failed to save order");
    }

    const orderItems = items.map((item) => ({
      order_id: order.id,
      product_name: item.product.name,
      product_slug: item.product.slug,
      product_image: item.product.images[0] || null,
      size: item.size,
      quantity: item.quantity,
      price: item.product.discountPrice || item.product.price,
    }));

    const { error: itemsError } = await supabase.from("order_items").insert(orderItems);
    if (itemsError) {
      throw new Error(itemsError.message);
    }

    return order.id;
  };

  const handlePayment = async () => {
    if (!draft || items.length === 0 || !user) {
      navigate("/checkout");
      return;
    }

    setProcessing(true);

    try {
      const response = await fetch("http://localhost:5000/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: orderTotal }),
      });

      const orderData = await response.json();
      if (!response.ok) {
        throw new Error(orderData?.error || "Failed to create payment order");
      }

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_placeholder",
        amount: orderData.amount,
        currency: orderData.currency,
        order_id: orderData.id,
        name: "Shree Jii Clothing",
        description: `Order payment for ${items.length} item(s)`,
        handler: async function (razorpayResponse: any) {
          try {
            const verifyResponse = await fetch("http://localhost:5000/api/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: razorpayResponse.razorpay_order_id,
                razorpay_payment_id: razorpayResponse.razorpay_payment_id,
                razorpay_signature: razorpayResponse.razorpay_signature,
              }),
            });

            const verifyData = await verifyResponse.json();
            if (!verifyResponse.ok || !verifyData.success) {
              throw new Error(verifyData.error || "Payment verification failed");
            }

            const orderId = await saveOrder(razorpayResponse);
            clearCart();
            sessionStorage.removeItem("checkoutDraft");
            toast({ title: "Payment Successful! 🎉", description: "Your order has been placed." });
            navigate(`/order-confirmation?order_id=${orderId}`);
          } catch (paymentError: any) {
            toast({ title: "Payment Failed", description: paymentError.message || "Unable to verify payment.", variant: "destructive" });
          }
        },
        prefill: {
          name: draft.fullName,
          email: draft.email,
          contact: draft.phone,
        },
        theme: { color: "#6B1D2A" },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (error: any) {
      toast({ title: "Payment Error", description: error.message || "Unable to create payment.", variant: "destructive" });
      console.error(error);
    } finally {
      setProcessing(false);
    }
  };

  if (!draft) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <ShoppingBag size={64} className="mx-auto text-muted-foreground mb-6" />
        <h1 className="font-heading text-3xl text-foreground mb-4">Complete Your Checkout</h1>
        <p className="font-body text-muted-foreground mb-8">We couldn't find any saved checkout details.</p>
        <Link to="/checkout">
          <Button variant="hero" size="lg">Return to Checkout</Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <SEOHead title="Payment" description="Finish payment for your order." />
      <div className="container mx-auto px-4 py-10">
        <SectionHeading title="Payment" subtitle="Secure payment with Razorpay" />

        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg text-foreground">Shipping Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="font-body text-muted-foreground">{draft.fullName}</p>
                <p className="font-body text-muted-foreground">{draft.phone}</p>
                <p className="font-body text-muted-foreground">{draft.email}</p>
                <p className="font-body text-muted-foreground">{draft.address}</p>
                <p className="font-body text-muted-foreground">{draft.city}, {draft.state} {draft.pincode}</p>
                {draft.notes && <p className="font-body text-muted-foreground">Note: {draft.notes}</p>}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg text-foreground">Payment Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="text-foreground">₹{totalPrice.toLocaleString()}</span>
                </div>
                {draft.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>-₹{draft.discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="text-foreground">{draft.shipping === 0 ? "Free" : `₹${draft.shipping}`}</span>
                </div>
                <div className="h-px bg-border" />
                <div className="flex justify-between font-heading text-lg">
                  <span>Total</span>
                  <span className="text-secondary">{amountString}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg text-foreground">Complete Payment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="font-body text-muted-foreground">You are about to pay {amountString} for {items.length} item(s).</p>
                <Button className="w-full py-6" variant="maroon" disabled={processing} onClick={handlePayment}>
                  {processing ? "Processing..." : `Pay ${amountString}`}
                </Button>
                <p className="text-xs text-center text-muted-foreground font-body flex items-center justify-center gap-1">
                  <ShieldCheck size={12} className="text-secondary" /> Secure payment powered by Razorpay
                </p>
                <Link to="/checkout" className="inline-flex items-center gap-2 text-secondary underline text-sm">
                  <ArrowLeft size={14} /> Back to shipping details
                </Link>
              </CardContent>
            </Card>
            <TrustBadges />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payment;
