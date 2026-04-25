import { ShieldCheck, RotateCcw, Truck, CreditCard } from "lucide-react";

interface TrustBadgesProps {
  variant?: "horizontal" | "vertical";
  className?: string;
}

const badges = [
  { icon: ShieldCheck, title: "SSL Secured", desc: "100% Secure Payment" },
  { icon: RotateCcw, title: "Easy Returns", desc: "7-Day Return Policy" },
  { icon: Truck, title: "Fast Delivery", desc: "3–7 Business Days" },
  { icon: CreditCard, title: "Multiple Payments", desc: "UPI, Cards, COD" },
];

const TrustBadges = ({ variant = "horizontal", className = "" }: TrustBadgesProps) => {
  if (variant === "vertical") {
    return (
      <div className={`space-y-3 ${className}`}>
        {badges.map((b) => (
          <div key={b.title} className="flex items-center gap-3">
            <b.icon size={18} className="text-secondary shrink-0" />
            <div>
              <p className="text-sm font-heading text-foreground">{b.title}</p>
              <p className="text-xs font-body text-muted-foreground">{b.desc}</p>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <section className={`py-8 border-y border-border bg-card ${className}`}>
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {badges.map((b) => (
            <div key={b.title} className="flex flex-col items-center text-center gap-2">
              <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center">
                <b.icon size={22} className="text-secondary" />
              </div>
              <p className="font-heading text-sm text-foreground">{b.title}</p>
              <p className="text-xs font-body text-muted-foreground">{b.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustBadges;
