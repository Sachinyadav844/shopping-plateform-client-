import { Link } from "react-router-dom";
import logo from "@/assets/logo.png";

const Footer = () => {
  return (
    <footer className="bg-foreground text-primary-foreground">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <img src={logo} alt="Shree Jii Clothing" className="h-14 w-auto mb-4 brightness-150 hover:scale-105 transition-transform duration-300" />
            <p className="text-sm opacity-70 font-body leading-relaxed">
              Wear Tradition With Royalty. Premium men's clothing inspired by Indian heritage and crafted for the modern gentleman.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading text-lg text-secondary mb-4">Quick Links</h4>
            <ul className="space-y-2">
              {[
                { label: "Shop", to: "/shop" },
                { label: "T-Shirts", to: "/shop?category=t-shirts" },
                { label: "Shirts", to: "/shop?category=shirts" },
                { label: "Jeans & Cargo", to: "/shop?category=jeans-cargo" },
              ].map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className="text-sm opacity-70 hover:opacity-100 hover:text-secondary transition-all font-body">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="font-heading text-lg text-secondary mb-4">Customer Care</h4>
            <ul className="space-y-2">
              {[
                { label: "About Us", to: "/about" },
                { label: "Contact Us", to: "/contact" },
                { label: "Shipping Policy", to: "/shipping-policy" },
                { label: "Return & Refund Policy", to: "/return-policy" },
                { label: "Privacy Policy", to: "/privacy-policy" },
                { label: "Terms & Conditions", to: "/terms" },
              ].map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className="text-sm opacity-70 hover:opacity-100 hover:text-secondary transition-all font-body">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-heading text-lg text-secondary mb-4">Get In Touch</h4>
            <div className="space-y-2 text-sm opacity-70 font-body">
              <p>Email: shreejiclothing720@gmail.com</p>
              <p>Phone: +91 7878031129</p>
              <p>Mon - Sat: 10:00 AM - 7:00 PM</p>
            </div>
            <a
              href="https://wa.me/917878031129"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-4 text-sm bg-secondary/20 text-secondary px-4 py-2 rounded hover:bg-secondary/30 transition-colors font-body"
            >
              Chat on WhatsApp
            </a>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-secondary/20 mt-12 pt-8 text-center space-y-2">
          <p className="text-sm opacity-50 font-body">
            © 2026 Shree Jii Clothing. All rights reserved. Crafted with tradition & love.
          </p>
          <p className="text-xs opacity-40 font-body">
            GST : 08DVNPG3059J1Z6 | Shree Jii Clothing, Jaipur, Rajasthan, India
          </p>
          <p className="text-xs opacity-40 font-body">
            Developed by Shelja Sharma
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
