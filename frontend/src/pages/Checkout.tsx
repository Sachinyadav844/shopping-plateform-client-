import { useState, useEffect } from "react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import SectionHeading from "@/components/SectionHeading";
import TrustBadges from "@/components/TrustBadges";
import SEOHead from "@/components/SEOHead";
import { ShoppingBag, Tag, ShieldCheck, CreditCard, Smartphone, Banknote, AlertCircle } from "lucide-react";
import PhoneInput from "@/components/PhoneInput";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { getCitiesByState, validatePincodeForState } from "@/data/state-cities";

// Indian States and Union Territories
const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  // Union Territories
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Lakshadweep",
  "Delhi",
  "Puducherry",
  "Ladakh",
  "Jammu and Kashmir",
];

const paymentMethods = [
  { icon: Smartphone, label: "UPI", desc: "GPay, PhonePe, Paytm" },
  { icon: CreditCard, label: "Cards", desc: "Visa, MasterCard, RuPay" },
  { icon: Banknote, label: "COD", desc: "Cash on Delivery" },
];

const Checkout = () => {
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: user?.user_metadata?.full_name || "",
    email: user?.email || "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    notes: "",
  });
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [pincodeError, setPincodeError] = useState<string | null>(null);

  // Load Razorpay script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  // Get available cities for selected state
  const availableCities = form.state ? getCitiesByState(form.state) : [];

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <ShoppingBag size={64} className="mx-auto text-muted-foreground mb-6" />
        <h1 className="font-heading text-3xl text-foreground mb-4">Cart is Empty</h1>
        <p className="font-body text-muted-foreground mb-8">Add items to your cart before checkout.</p>
        <Link to="/shop">
          <Button variant="hero" size="lg">Start Shopping</Button>
        </Link>
      </div>
    );
  }

  const shipping = totalPrice > 1999 ? 0 : 99;
  const grandTotal = totalPrice - discount + shipping;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    // Handle state change - clear city when state changes
    if (name === "state") {
      setForm((prev) => ({ ...prev, [name]: value, city: "", pincode: "" }));
      setPincodeError(null);
      return;
    }
    
    // Handle pincode validation
    if (name === "pincode") {
      if (form.state && value.length === 6) {
        const isValid = validatePincodeForState(form.state, value);
        setPincodeError(isValid ? null : `Invalid pincode for ${form.state}`);
      } else if (value.length === 6 && !/^\d{6}$/.test(value)) {
        setPincodeError("Pincode must contain 6 digits");
      } else {
        setPincodeError(null);
      }
    }
    
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleStateChange = (value: string) => {
    // Clear city and pincode when state changes
    setForm((prev) => ({ ...prev, state: value, city: "", pincode: "" }));
    setPincodeError(null);
  };

  const handleCityChange = (value: string) => {
    setForm((prev) => ({ ...prev, city: value }));
  };

  const applyCoupon = () => {
    if (coupon.toUpperCase() === "SHREEJI10") {
      const d = Math.round(totalPrice * 0.1);
      setDiscount(d);
      toast({ title: "Coupon Applied!", description: `You saved ₹${d.toLocaleString()}` });
    } else {
      setDiscount(0);
      toast({ title: "Invalid Coupon", description: "This coupon code is not valid.", variant: "destructive" });
    }
  };

  const saveOrder = async () => {
    if (!user) throw new Error("Login required to save order");

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        user_id: user.id,
        order_number: "temp",
        status: "pending" as const,
        payment_status: "pending" as const,
        payment_method: "cod",
        subtotal: totalPrice,
        discount,
        shipping,
        total: grandTotal,
        coupon_code: coupon || null,
        full_name: form.fullName,
        email: form.email,
        phone: form.phone,
        address: form.address,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        notes: form.notes || null,
      })
      .select("id")
      .single();

    if (orderError || !order) throw new Error(orderError?.message || "Failed to create order");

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
    if (itemsError) throw new Error(itemsError.message);

    return order.id;
  };

  const handlePayment = async () => {
    const { fullName, email, phone, address, city, state, pincode } = form;
    if (!fullName || !email || !phone || !address || !city || !state || !pincode) {
      toast({ title: "Missing Details", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }

    if (!user) {
      toast({ title: "Login Required", description: "Please login to complete your order.", variant: "destructive" });
      navigate("/login");
      return;
    }

    setProcessing(true);

    try {
      // Create order in database first
      const orderId = await saveOrder();

      // Create Razorpay order
      const response = await fetch('http://localhost:5000/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: grandTotal }),
      });

      const orderData = await response.json();

      if (!response.ok) {
        throw new Error('Failed to create payment order');
      }

      // Open Razorpay checkout
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_placeholder',
        amount: orderData.amount,
        currency: orderData.currency,
        order_id: orderData.id,
        name: "Shree Jii Clothing",
        description: `Order for ${items.length} item(s)`,
        handler: async function (response: any) {
          try {
            // Verify payment
            const verifyResponse = await fetch('http://localhost:5000/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            if (verifyResponse.ok) {
              // Update order status to paid
              await supabase.from('orders').update({ payment_status: 'paid' }).eq('id', orderId);
              clearCart();
              toast({ title: "Payment Successful! 🎉", description: "Your order has been placed." });
              navigate("/account");
            } else {
              throw new Error('Payment verification failed');
            }
          } catch {
            toast({ title: "Verification Error", description: "Payment succeeded but verification failed. Contact support.", variant: "destructive" });
          }
        },
        prefill: { name: fullName, email, contact: phone },
        theme: { color: "#6B1D2A" },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      toast({ title: "Order Failed", description: err.message || "Something went wrong.", variant: "destructive" });
    }
    setProcessing(false);
  };

  return (
    <div>
      <SEOHead title="Checkout" description="Complete your order securely at Shree Jii Clothing." />
      <div className="container mx-auto px-4 py-10">
        <SectionHeading title="Checkout" subtitle="Complete your order" />

        {/* Guest notice */}
        {!user && (
          <div className="max-w-6xl mx-auto mb-6 p-4 bg-secondary/10 border border-secondary/30 rounded-lg text-center">
            <p className="font-body text-sm text-foreground">
              <Link to="/login" className="text-secondary font-bold underline">Login</Link> for a faster checkout, or continue as guest below.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg text-foreground">Shipping Address</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name *</Label>
                    <Input id="fullName" name="fullName" value={form.fullName} onChange={handleChange} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number *</Label>
                  <PhoneInput value={form.phone} onChange={(val) => setForm(prev => ({ ...prev, phone: val }))} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Street Address *</Label>
                  <Textarea id="address" name="address" placeholder="House no, Street, Locality" value={form.address} onChange={handleChange} required />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="state">State *</Label>
                    <Select value={form.state} onValueChange={handleStateChange}>
                      <SelectTrigger id="state" className="w-full">
                        <SelectValue placeholder="Select State" />
                      </SelectTrigger>
                      <SelectContent>
                        {INDIAN_STATES.map((state) => (
                          <SelectItem key={state} value={state}>
                            {state}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="city">City *</Label>
                    <Select value={form.city} onValueChange={handleCityChange} disabled={!form.state}>
                      <SelectTrigger id="city" className="w-full" disabled={!form.state}>
                        <SelectValue placeholder={form.state ? "Select City" : "Select State First"} />
                      </SelectTrigger>
                      <SelectContent>
                        {availableCities.map((city) => (
                          <SelectItem key={city} value={city}>
                            {city}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="pincode">Pincode *</Label>
                    <div className="relative">
                      <Input
                        id="pincode"
                        name="pincode"
                        placeholder="6-digit pincode"
                        value={form.pincode}
                        onChange={handleChange}
                        maxLength={6}
                        required
                        className={pincodeError ? "border-destructive" : ""}
                      />
                      {pincodeError && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          <AlertCircle size={18} className="text-destructive" />
                        </div>
                      )}
                    </div>
                    {pincodeError && (
                      <p className="text-xs text-destructive font-body">{pincodeError}</p>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Order Notes (optional)</Label>
                  <Textarea id="notes" name="notes" placeholder="Special instructions for delivery" value={form.notes} onChange={handleChange} />
                </div>
              </CardContent>
            </Card>

            {/* Payment Methods Display */}
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg text-foreground">Payment Methods</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  {paymentMethods.map((pm) => (
                    <div key={pm.label} className="flex flex-col items-center text-center p-4 bg-card rounded-lg border border-border">
                      <pm.icon size={24} className="text-secondary mb-2" />
                      <p className="font-heading text-sm text-foreground">{pm.label}</p>
                      <p className="text-xs font-body text-muted-foreground">{pm.desc}</p>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-center gap-2 mt-4 text-xs font-body text-muted-foreground">
                  <ShieldCheck size={14} className="text-secondary" />
                  <span>SSL Encrypted · 100% Secure Checkout · PCI-DSS Compliant</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg text-foreground">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {items.map((item) => {
                  const price = item.product.discountPrice || item.product.price;
                  return (
                    <div key={`${item.product.id}-${item.size}`} className="flex justify-between text-sm font-body">
                      <span className="text-foreground">
                        {item.product.name} × {item.quantity}
                        <span className="text-muted-foreground"> ({item.size})</span>
                      </span>
                      <span className="text-foreground">₹{(price * item.quantity).toLocaleString()}</span>
                    </div>
                  );
                })}

                <div className="h-px bg-border" />

                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input placeholder="Coupon code" value={coupon} onChange={(e) => setCoupon(e.target.value)} className="pl-9 text-sm" />
                  </div>
                  <Button variant="outline" size="sm" onClick={applyCoupon}>Apply</Button>
                </div>

                <div className="h-px bg-border" />

                <div className="space-y-2 font-body text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="text-foreground">₹{totalPrice.toLocaleString()}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount</span>
                      <span>-₹{discount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className="text-foreground">{shipping === 0 ? "Free" : `₹${shipping}`}</span>
                  </div>
                  <div className="h-px bg-border" />
                  <div className="flex justify-between font-heading text-lg">
                    <span className="text-foreground">Total</span>
                    <span className="text-secondary">₹{grandTotal.toLocaleString()}</span>
                  </div>
                </div>

                <Button variant="maroon" className="w-full py-6 text-base" disabled={processing} onClick={handlePayment}>
                  {processing ? "Processing..." : `Pay ₹${grandTotal.toLocaleString()}`}
                </Button>

                <p className="text-xs text-center text-muted-foreground font-body flex items-center justify-center gap-1">
                  <ShieldCheck size={12} className="text-secondary" /> Secure payment powered by Razorpay
                </p>

                <div className="text-xs text-center space-y-1 font-body text-muted-foreground pt-2 border-t border-border">
                  <p>Free shipping on orders above ₹1,999</p>
                  <p>
                    <Link to="/shipping-policy" className="text-secondary underline">Shipping Policy</Link>
                    {" · "}
                    <Link to="/return-policy" className="text-secondary underline">Return Policy</Link>
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <TrustBadges />
    </div>
  );
};

export default Checkout;
