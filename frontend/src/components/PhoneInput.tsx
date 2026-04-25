import { Input } from "@/components/ui/input";
import { Phone } from "lucide-react";
import { useCallback } from "react";

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  className?: string;
}

const formatIndianPhone = (raw: string): string => {
  // Keep only digits and leading +
  const hasPlus = raw.startsWith("+");
  const digits = raw.replace(/\D/g, "");
  
  if (digits.length === 0) return hasPlus ? "+" : "";
  
  // If starts with 91 (country code)
  if (digits.startsWith("91") && digits.length > 2) {
    const local = digits.slice(2);
    if (local.length <= 5) return `+91 ${local}`;
    return `+91 ${local.slice(0, 5)} ${local.slice(5, 10)}`;
  }
  
  // Raw digits without country code
  if (digits.length <= 5) return hasPlus ? `+${digits}` : digits;
  if (digits.length <= 10 && !hasPlus) return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  
  return hasPlus ? `+${digits}` : digits;
};

const PhoneInput = ({ value, onChange, id = "phone", className = "" }: PhoneInputProps) => {
  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const formatted = formatIndianPhone(raw);
    onChange(formatted);
  }, [onChange]);

  return (
    <div className="space-y-1">
      <div className="relative">
        <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input
          id={id}
          type="tel"
          inputMode="numeric"
          placeholder="+91 00000 00000"
          value={value}
          onChange={handleChange}
          className={`pl-9 ${className}`}
        />
      </div>
      <p className="text-xs text-muted-foreground">Include country code (+91)</p>
    </div>
  );
};

export default PhoneInput;
