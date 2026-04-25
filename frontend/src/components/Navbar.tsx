import { Link } from "react-router-dom";
import { ShoppingBag, Heart, User, Menu, X, LogIn } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import logo from "@/assets/logo.png";

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalItems } = useCart();
  const { user } = useAuth();

  const navLinks = [
    { label: "Home", to: "/" },
    { label: "Shop", to: "/shop" },
    { label: "T-Shirts", to: "/shop?category=t-shirts" },
    { label: "Shirts", to: "/shop?category=shirts" },
    { label: "Jeans & Cargo", to: "/shop?category=jeans-cargo" },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 text-foreground"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          {/* Logo */}
          <Link to="/" className="flex items-center">
            <img src={logo} alt="Shree Jii Clothing" className="h-10 md:h-14 w-auto hover:opacity-90 transition-opacity duration-300" />
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                className="text-sm font-body tracking-wider uppercase text-foreground hover:text-secondary transition-colors duration-300"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Icons */}
          <div className="flex items-center gap-2 sm:gap-4">
            <Link to="/cart" className="relative p-2 text-foreground hover:text-secondary transition-colors">
              <ShoppingBag size={22} />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs w-5 h-5 rounded-full flex items-center justify-center font-body">
                  {totalItems}
                </span>
              )}
            </Link>
            <Link to="/account" className="p-2 text-foreground hover:text-secondary transition-colors">
              <Heart size={22} />
            </Link>
            {user ? (
              <Link to="/account" className="p-2 text-foreground hover:text-secondary transition-colors">
                <User size={22} />
              </Link>
            ) : (
              <Link to="/login" className="p-2 text-foreground hover:text-secondary transition-colors flex items-center gap-1 text-sm font-body">
                <LogIn size={18} /> <span className="hidden sm:inline">Login</span>
              </Link>
            )}
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden pb-4 border-t border-border animate-fade-in">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                className="block py-3 text-sm font-body tracking-wider uppercase text-foreground hover:text-secondary transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            {!user && (
              <Link
                to="/login"
                className="block py-3 text-sm font-body tracking-wider uppercase text-secondary"
                onClick={() => setMobileOpen(false)}
              >
                Login / Register
              </Link>
            )}
            {user && (
              <Link
                to="/account"
                className="block py-3 text-sm font-body tracking-wider uppercase text-secondary"
                onClick={() => setMobileOpen(false)}
              >
                My Account
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
