import { useState } from "react";
import SectionHeading from "@/components/SectionHeading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, Phone, MapPin, MessageCircle } from "lucide-react";
import { toast } from "sonner";

const ContactUs = () => {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Message sent! We'll get back to you within 24 hours.");
    setForm({ name: "", email: "", subject: "", message: "" });
  };

  return (
    <div className="container mx-auto px-4 py-16 max-w-6xl">
      <SectionHeading title="Contact Us" subtitle="We'd love to hear from you" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Contact Info */}
        <div className="space-y-6">
          <h2 className="font-heading text-2xl text-foreground">Get In Touch</h2>
          <p className="font-body text-muted-foreground">
            Have a question, concern or suggestion? Reach out to us and we'll respond as soon as possible.
          </p>

          <div className="space-y-4">
            {[
              { icon: Mail, label: "Email", value: "shreejiclothing720@gmail.com" },
              { icon: Phone, label: "Phone", value: "+91 7878031129" },
              { icon: MapPin, label: "Address", value: "Shree Jii Clothing, Jaipur, Rajasthan, India" },
            ].map((item) => (
              <Card key={item.label}>
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center shrink-0">
                    <item.icon size={18} className="text-secondary" />
                  </div>
                  <div>
                    <p className="font-heading text-sm text-foreground">{item.label}</p>
                    <p className="font-body text-sm text-muted-foreground">{item.value}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <a
            href="https://wa.me/917878031129"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2"
          >
            <Button variant="hero" size="lg" className="gap-2">
              <MessageCircle size={18} /> Chat on WhatsApp
            </Button>
          </a>

          <p className="font-body text-sm text-muted-foreground">
            Business Hours: Mon – Sat, 10:00 AM – 7:00 PM IST
          </p>
        </div>

        {/* Contact Form */}
        <Card>
          <CardContent className="p-6">
            <h3 className="font-heading text-xl text-foreground mb-6">Send a Message</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input id="subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea id="message" rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
              </div>
              <Button variant="maroon" type="submit" className="w-full py-5">Send Message</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ContactUs;
