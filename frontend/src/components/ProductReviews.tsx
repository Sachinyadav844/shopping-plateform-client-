import { useState } from "react";
import { Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

interface Review {
  id: string;
  user_id: string;
  product_slug: string;
  rating: number;
  title: string | null;
  comment: string | null;
  reviewer_name: string;
  created_at: string;
}

const StarRating = ({ rating, onRate, interactive = false, size = 16 }: {
  rating: number;
  onRate?: (r: number) => void;
  interactive?: boolean;
  size?: number;
}) => (
  <div className="flex gap-0.5">
    {Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        size={size}
        className={`${i < rating ? "fill-secondary text-secondary" : "text-border"} ${interactive ? "cursor-pointer hover:text-secondary transition-colors" : ""}`}
        onClick={() => interactive && onRate?.(i + 1)}
      />
    ))}
  </div>
);

const ProductReviews = ({ productSlug }: { productSlug: string }) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [reviewerName, setReviewerName] = useState("");

  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ["reviews", productSlug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("product_reviews")
        .select("id, product_slug, rating, title, comment, reviewer_name, created_at, user_id")
        .eq("product_slug", productSlug)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Review[];
    },
  });

  const userReview = reviews.find((r) => r.user_id === user?.id);
  const avgRating = reviews.length > 0 ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Login required");
      if (rating === 0) throw new Error("Please select a rating");
      const { error } = await supabase.from("product_reviews").insert({
        user_id: user.id,
        product_slug: productSlug,
        rating,
        title: title || null,
        comment: comment || null,
        reviewer_name: reviewerName || user.email?.split("@")[0] || "Anonymous",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews", productSlug] });
      toast.success("Review submitted!");
      setShowForm(false);
      setRating(0);
      setTitle("");
      setComment("");
      setReviewerName("");
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("product_reviews").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews", productSlug] });
      toast.success("Review deleted");
    },
    onError: () => toast.error("Failed to delete review"),
  });

  return (
    <section className="py-12 border-t border-border">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="font-heading text-2xl text-foreground">Customer Reviews</h2>
          <div className="flex items-center gap-3 mt-2">
            <StarRating rating={Math.round(avgRating)} />
            <span className="text-sm text-muted-foreground font-body">
              {avgRating.toFixed(1)} out of 5 · {reviews.length} review{reviews.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
        {user && !userReview && !showForm && (
          <Button variant="gold-outline" onClick={() => setShowForm(true)}>Write a Review</Button>
        )}
      </div>

      {/* Review form */}
      {showForm && (
        <div className="bg-card border border-border rounded-lg p-6 mb-8 space-y-4">
          <h3 className="font-heading text-lg text-foreground">Your Review</h3>
          <div>
            <p className="text-sm font-body text-muted-foreground mb-2">Rating *</p>
            <StarRating rating={rating} onRate={setRating} interactive size={24} />
          </div>
          <Input
            placeholder="Your name"
            value={reviewerName}
            onChange={(e) => setReviewerName(e.target.value)}
          />
          <Input
            placeholder="Review title (optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Textarea
            placeholder="Share your experience with this product..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
          />
          <div className="flex gap-3">
            <Button variant="maroon" onClick={() => submitMutation.mutate()} disabled={submitMutation.isPending}>
              {submitMutation.isPending ? "Submitting..." : "Submit Review"}
            </Button>
            <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
          </div>
        </div>
      )}

      {!user && (
        <p className="text-sm text-muted-foreground font-body mb-6">
          <a href="/login" className="text-secondary hover:underline">Log in</a> to write a review.
        </p>
      )}

      {/* Reviews list */}
      {isLoading ? (
        <div className="py-8 text-center">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      ) : reviews.length === 0 ? (
        <p className="text-muted-foreground font-body text-center py-8">No reviews yet. Be the first to review this product!</p>
      ) : (
        <div className="space-y-6">
          {reviews.map((review) => (
            <div key={review.id} className="border-b border-border pb-6 last:border-0">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <StarRating rating={review.rating} />
                    {review.title && <span className="font-heading text-sm text-foreground">{review.title}</span>}
                  </div>
                  <p className="text-xs text-muted-foreground font-body">
                    {review.reviewer_name} · {new Date(review.created_at).toLocaleDateString("en-IN")}
                  </p>
                </div>
                {user?.id === review.user_id && (
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => deleteMutation.mutate(review.id)}>
                    <Trash2 size={14} />
                  </Button>
                )}
              </div>
              {review.comment && (
                <p className="mt-3 text-sm font-body text-muted-foreground leading-relaxed">{review.comment}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default ProductReviews;
