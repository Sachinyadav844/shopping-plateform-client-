import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Cookie } from "lucide-react";

const CookieConsent = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("cookie_consent");
    if (!consent) {
      const timer = setTimeout(() => setVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const accept = () => {
    localStorage.setItem("cookie_consent", "accepted");
    setVisible(false);
  };

  const decline = () => {
    localStorage.setItem("cookie_consent", "declined");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-foreground/95 backdrop-blur-sm border-t border-secondary/20 animate-fade-in">
      <div className="container mx-auto flex flex-col sm:flex-row items-center gap-4">
        <Cookie size={20} className="text-secondary shrink-0" />
        <p className="text-sm font-body text-primary-foreground/80 flex-1 text-center sm:text-left">
          We use cookies to enhance your browsing experience and analyze site traffic. By clicking "Accept", you consent to our use of cookies.{" "}
          <a href="/privacy-policy" className="text-secondary underline">Learn more</a>
        </p>
        <div className="flex gap-3 shrink-0">
          <button
            onClick={decline}
            className="min-h-[44px] px-5 py-2 rounded-md text-sm font-heading tracking-wider uppercase
              bg-cream-dark text-foreground border border-border
              hover:bg-foreground hover:text-primary-foreground hover:border-foreground
              active:scale-95 active:shadow-inner
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
              transition-all duration-300 cursor-pointer"
          >
            Decline
          </button>
          <Button variant="hero" size="sm" onClick={accept} className="min-h-[44px] px-5">
            Accept
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CookieConsent;
