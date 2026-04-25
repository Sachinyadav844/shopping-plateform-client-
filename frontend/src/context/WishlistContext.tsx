import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

interface WishlistContextType {
  wishlistSlugs: string[];
  loading: boolean;
  toggleWishlist: (slug: string) => void;
  isInWishlist: (slug: string) => boolean;
}

const WishlistContext = createContext<WishlistContextType>({
  wishlistSlugs: [],
  loading: false,
  toggleWishlist: () => {},
  isInWishlist: () => false,
});

export const useWishlist = () => useContext(WishlistContext);

export const WishlistProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [wishlistSlugs, setWishlistSlugs] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setWishlistSlugs([]);
      return;
    }
    setLoading(true);
    supabase
      .from("wishlists")
      .select("product_slug")
      .then(({ data }) => {
        setWishlistSlugs(data?.map((d) => d.product_slug) || []);
        setLoading(false);
      });
  }, [user]);

  const toggleWishlist = async (slug: string) => {
    if (!user) {
      toast.error("Please login to add to wishlist");
      return;
    }
    if (wishlistSlugs.includes(slug)) {
      setWishlistSlugs((prev) => prev.filter((s) => s !== slug));
      await supabase.from("wishlists").delete().eq("product_slug", slug).eq("user_id", user.id);
      toast.success("Removed from wishlist");
    } else {
      setWishlistSlugs((prev) => [...prev, slug]);
      await supabase.from("wishlists").insert({ product_slug: slug, user_id: user.id });
      toast.success("Added to wishlist");
    }
  };

  const isInWishlist = (slug: string) => wishlistSlugs.includes(slug);

  return (
    <WishlistContext.Provider value={{ wishlistSlugs, loading, toggleWishlist, isInWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};
