import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Mail, Lock, User, AlertCircle, CheckCircle, Clock } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import logo from "@/assets/logo.png";

const Register = () => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);
  
  const { sendSignupOtp, verifySignupOtp, signUp } = useAuth();
  const navigate = useNavigate();

  // Countdown timer for resend OTP
  useEffect(() => {
    if (resendCountdown > 0) {
      const timer = setTimeout(() => setResendCountdown(resendCountdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCountdown]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validate inputs
    if (!fullName.trim()) {
      setError("Please enter your full name");
      return;
    }

    if (!email) {
      setError("Please enter your email address");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    const { error } = await sendSignupOtp(email);
    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setResendCountdown(60);
    setOtpSent(true);
    setLoading(false);
  };

  const handleVerifyOtp = async () => {
    setError("");

    if (otp.length !== 6) {
      setError("Please enter the 6-digit OTP");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError("OTP must contain only numbers");
      return;
    }

    setLoading(true);
    
    // Verify OTP first
    const { error: verifyError } = await verifySignupOtp(email, otp);
    if (verifyError) {
      setError(verifyError.message);
      setLoading(false);
      return;
    }

    // Create account after OTP verification
    const { error: signupError } = await signUp(email, password, fullName);
    if (signupError) {
      setError(signupError.message);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  };

  const handleResendOtp = async () => {
    setError("");
    if (resendCountdown > 0) {
      setError(`Please wait ${resendCountdown} seconds before requesting a new OTP`);
      return;
    }
    setOtpSent(false);
    setOtp("");
    await handleSendOtp({ preventDefault: () => {} } as React.FormEvent);
  };

  if (success) {
    return (
      <div className="container mx-auto px-4 py-16 flex justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-8 text-center space-y-4">
            <CheckCircle size={48} className="mx-auto text-green-600" />
            <h2 className="font-heading text-xl text-foreground">Account Created Successfully</h2>
            <p className="font-body text-muted-foreground text-sm">
              Welcome to Shree Jii Clothing! Your email has been verified and your account is ready to use.
            </p>
            <Link to="/login">
              <Button variant="maroon" className="mt-4">
                Go to Login
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16 flex justify-center">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-4">
          <Link to="/" className="flex justify-center">
            <img src={logo} alt="Shree Jii Clothing" className="h-16 w-auto hover:scale-105 transition-transform duration-300" />
          </Link>
          <CardTitle className="font-heading text-2xl text-primary">Create Account</CardTitle>
          <CardDescription className="font-body">Join Shree Jii Clothing</CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm mb-4">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input id="fullName" placeholder="Your full name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="pl-9" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-9" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input id="password" type="password" placeholder="Min. 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-9" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input id="confirmPassword" type="password" placeholder="Re-enter password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="pl-9" required />
                </div>
              </div>
              <Button type="submit" variant="maroon" className="w-full" disabled={loading}>
                {loading ? "Sending OTP..." : "Create Account"}
              </Button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/10">
                  <CheckCircle size={18} className="text-secondary mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-heading text-foreground">OTP Sent Successfully</p>
                    <p className="text-xs text-muted-foreground font-body">Check your email for a 6-digit verification code</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="otp">Enter Verification Code</Label>
                  <p className="text-xs text-muted-foreground font-body">Code sent to {email}</p>
                </div>

                <div className="flex justify-center">
                  <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                    <InputOTPGroup>
                      <InputOTPSlot index={0} />
                      <InputOTPSlot index={1} />
                      <InputOTPSlot index={2} />
                      <InputOTPSlot index={3} />
                      <InputOTPSlot index={4} />
                      <InputOTPSlot index={5} />
                    </InputOTPGroup>
                  </InputOTP>
                </div>

                <Button 
                  variant="maroon" 
                  className="w-full" 
                  disabled={loading || otp.length !== 6} 
                  onClick={handleVerifyOtp}
                >
                  {loading ? "Verifying..." : "Verify & Create Account"}
                </Button>
              </div>

              <div className="space-y-2 pt-2 border-t border-border">
                {resendCountdown > 0 ? (
                  <button 
                    disabled 
                    className="text-xs text-muted-foreground w-full text-center flex items-center justify-center gap-1"
                  >
                    <Clock size={14} />
                    Resend OTP in {resendCountdown}s
                  </button>
                ) : (
                  <button 
                    onClick={handleResendOtp}
                    className="text-xs text-secondary hover:underline w-full text-center font-medium"
                  >
                    Didn't receive code? Resend
                  </button>
                )}
                
                <button 
                  onClick={() => { setOtpSent(false); setOtp(""); setError(""); }} 
                  className="text-xs text-muted-foreground hover:underline w-full text-center"
                >
                  Use different email
                </button>
              </div>
            </div>
          )}

          <p className="text-center text-sm font-body text-muted-foreground mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-secondary hover:underline font-medium">Sign in</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default Register;
