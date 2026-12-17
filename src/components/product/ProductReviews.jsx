import { useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import Rating from "@/components/product/Rating";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function ProductReviews({ product, reviews, onSubmitted }) {
  const { isAuthenticated, user, navigateToLogin } = useAuth();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (!comment.trim()) return;
    setSaving(true);
    try {
      await base44.entities.Review.create({
        product_id: product.id,
        product_slug: product.slug,
        name: user?.full_name || user?.email || "NEXORA customer",
        rating,
        comment: comment.trim(),
      });
      setComment("");
      setRating(5);
      toast.success("Thank you — your review is live");
      onSubmitted?.();
    } catch {
      toast.error("We could not save your review. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section id="reviews" className="border-t border-border pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Customer reviews</p>
          <h2 className="display-title mt-3 text-3xl">What buyers say</h2>
        </div>
        <Rating value={product.rating} count={product.review_count} size="md" />
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5">
          {reviews.length === 0 ? (
            <p className="rounded-[22px] border border-dashed border-border p-8 text-sm text-muted-foreground">
              No written reviews yet — be the first to share your experience.
            </p>
          ) : (
            reviews.map((review) => (
              <article key={review.id} className="rounded-[22px] border border-border/70 bg-card p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">{review.name}</p>
                    <p className="mt-0.5 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                      {formatDate(review.created_date)}
                    </p>
                  </div>
                  <Rating value={review.rating} />
                </div>
                <p className="mt-4 text-sm leading-relaxed text-foreground/80">{review.comment}</p>
              </article>
            ))
          )}
        </div>

        <div className="rounded-[22px] border border-border bg-secondary/40 p-6">
          <p className="font-display text-xl">Write a review</p>
          {isAuthenticated ? (
            <form onSubmit={submit} className="mt-4 space-y-4">
              <div>
                <p className="eyebrow">Your rating</p>
                <div className="mt-2 flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      aria-label={`${value} star`}
                      className={cn(
                        "h-9 w-9 rounded-full border text-xs transition-colors",
                        value <= rating
                          ? "border-accent bg-accent text-primary"
                          : "border-border text-muted-foreground"
                      )}
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
                required
                placeholder="How did it fit, feel, perform?"
                className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-accent"
              />
              <button
                type="submit"
                disabled={saving}
                className="h-12 w-full rounded-full bg-primary text-[11px] uppercase tracking-[0.16em] text-primary-foreground disabled:opacity-60"
              >
                {saving ? "Posting…" : "Post review"}
              </button>
            </form>
          ) : (
            <div className="mt-4">
              <p className="text-sm text-muted-foreground">
                Sign in to share your experience with other shoppers.
              </p>
              <button
                type="button"
                onClick={() => navigateToLogin()}
                className="mt-4 h-12 w-full rounded-full bg-primary text-[11px] uppercase tracking-[0.16em] text-primary-foreground"
              >
                Sign in to review
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}