
"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import {
  BadgeCheck,
  Loader2,
  MessageSquareText,
  Pencil,
  Send,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Review {
  _id?: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
  updatedAt?: string;
}

interface ReviewSummary {
  averageRating: number;
  totalReviews: number;
  distribution: Record<number, number>;
}

interface ProductReviewsProps {
  productId: string;
}

const emptySummary: ReviewSummary = {
  averageRating: 0,
  totalReviews: 0,
  distribution: {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  },
};

function formatReviewDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

function StarDisplay({
  rating,
  size = "sm",
}: {
  rating: number;
  size?: "sm" | "lg";
}) {
  return (
    <div
      className="flex items-center gap-1"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${
            size === "lg" ? "h-5 w-5" : "h-3.5 w-3.5"
          } ${
            star <= rating
              ? "fill-[#A58A4A] text-[#A58A4A]"
              : "fill-transparent text-[#D8DCD2]"
          }`}
          strokeWidth={1.5}
        />
      ))}
    </div>
  );
}

function InteractiveStars({
  rating,
  onChange,
}: {
  rating: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: 5 }, (_, index) => {
        const value = index + 1;

        return (
          <button
            key={value}
            type="button"
            onClick={() => onChange(value)}
            aria-label={`Rate ${value} out of 5`}
            aria-pressed={rating === value}
            className="rounded-sm p-1 transition-transform hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#71866D]"
          >
            <Star
              className={`h-7 w-7 transition-colors ${
                value <= rating
                  ? "fill-[#A58A4A] text-[#A58A4A]"
                  : "text-[#C8CEC2]"
              }`}
              strokeWidth={1.5}
            />
          </button>
        );
      })}
    </div>
  );
}

export function ProductReviews({
  productId,
}: ProductReviewsProps) {
  const { getToken, isLoaded, isSignedIn } = useAuth();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [summary, setSummary] = useState<ReviewSummary>(emptySummary);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [eligible, setEligible] = useState(false);
  const [myReview, setMyReview] = useState<Review | null>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");

  const [showAll, setShowAll] = useState(false);

  const loadReviews = useCallback(async () => {
    setIsLoading(true);

    try {
      const publicResponse = await fetch(
        `${API_URL}/api/reviews/${productId}`,
        { cache: "no-store" }
      );

      const publicData = await publicResponse.json();

      if (!publicResponse.ok || !publicData.success) {
        throw new Error(
          publicData.message || "Unable to load reviews."
        );
      }

      setReviews(publicData.reviews || []);
      setSummary(publicData.summary || emptySummary);

      if (isLoaded && isSignedIn) {
        const token = await getToken();

        if (!token) {
          setEligible(false);
          setMyReview(null);
          return;
        }

        const customerResponse = await fetch(
          `${API_URL}/api/reviews/${productId}/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        const customerData = await customerResponse.json();

        if (customerResponse.ok && customerData.success) {
          setEligible(Boolean(customerData.eligible));
          setMyReview(customerData.review || null);
        } else {
          setEligible(false);
          setMyReview(null);
        }
      } else if (isLoaded) {
        setEligible(false);
        setMyReview(null);
      }
    } catch (error) {
      console.error("Review loading error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to load reviews."
      );
    } finally {
      setIsLoading(false);
    }
  }, [productId, isLoaded, isSignedIn, getToken]);

  useEffect(() => {
    if (!isLoaded) return;

    loadReviews();
  }, [isLoaded, isSignedIn, loadReviews]);

  const resetForm = () => {
    setRating(5);
    setTitle("");
    setComment("");
    setIsEditing(false);
    setShowForm(false);
  };

  const startNewReview = () => {
    if (!isSignedIn) {
      window.location.href =
        `/sign-in?redirect_url=${encodeURIComponent(
          `/product/${productId}`
        )}#reviews`;

      return;
    }

    if (!eligible) {
      toast.error(
        "A paid and delivered purchase is required to review this product."
      );
      return;
    }

    if (myReview) {
      toast.error("You have already reviewed this product.");
      return;
    }

    setRating(5);
    setTitle("");
    setComment("");
    setIsEditing(false);
    setShowForm(true);
  };

  const startEditing = () => {
    if (!myReview) return;

    setRating(myReview.rating);
    setTitle(myReview.title || "");
    setComment(myReview.comment);
    setIsEditing(true);
    setShowForm(true);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isSignedIn || !eligible || isSaving) return;

    if (comment.trim().length < 20) {
      toast.error("Please write at least 20 characters in your review.");
      return;
    }

    if (comment.trim().length > 1500) {
      toast.error("Your review cannot exceed 1500 characters.");
      return;
    }

    setIsSaving(true);

    try {
      const token = await getToken();

      if (!token) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const endpoint = isEditing && myReview?._id
        ? `${API_URL}/api/reviews/${myReview._id}`
        : `${API_URL}/api/reviews/${productId}`;

      const response = await fetch(endpoint, {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          rating,
          title: title.trim(),
          comment: comment.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to publish your review.");
      }

      toast.success(
        isEditing
          ? "Your review has been updated."
          : "Thank you for sharing your experience."
      );

      resetForm();
      await loadReviews();
    } catch (error) {
      console.error("Review submission error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to save your review."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!myReview?._id || isDeleting) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete your review?"
    );

    if (!confirmed) return;

    setIsDeleting(true);

    try {
      const token = await getToken();

      if (!token) {
        throw new Error("Please sign in again.");
      }

      const response = await fetch(
        `${API_URL}/api/reviews/${myReview._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete your review.");
      }

      toast.success("Your review has been deleted.");
      resetForm();
      await loadReviews();
    } catch (error) {
      console.error("Delete review error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to delete your review."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const displayedReviews = showAll
    ? reviews
    : reviews.slice(0, 5);

  return (
    <section
      id="reviews"
      className="border-t border-[#E7E9E1] bg-[#FCFBF8] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-14">
        {/* SECTION INTRO */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#87947E]">
              The customer experience
            </p>

            <h2 className="mt-3 font-serif text-3xl tracking-tight text-[#293F30] sm:text-4xl">
              Reviews & experiences
            </h2>

            <p className="mt-3 max-w-xl text-[12px] leading-7 text-[#858B80] sm:text-[13px]">
              Honest feedback from customers who have experienced
              this product firsthand.
            </p>
          </div>

          {isLoaded && isSignedIn && eligible && !myReview && (
            <button
              type="button"
              onClick={startNewReview}
              className="inline-flex h-11 items-center justify-center gap-2 border border-[#293F30] bg-[#293F30] px-5 text-[10px] font-semibold uppercase tracking-[0.13em] text-white transition-colors hover:bg-[#1B3022]"
            >
              <Pencil className="h-3.5 w-3.5" />
              Write a review
            </button>
          )}
        </div>

        {/* SUMMARY */}
        <div className="mt-10 grid grid-cols-1 gap-8 border-y border-[#E7E9E1] py-8 md:grid-cols-[0.85fr_1.15fr] md:gap-14 md:py-10">
          <div className="flex flex-col justify-center">
            <div className="flex items-end gap-3">
              <span className="font-serif text-6xl leading-none text-[#293F30]">
                {summary.averageRating.toFixed(1)}
              </span>

              <span className="pb-1 text-xs text-[#92988B]">
                out of 5
              </span>
            </div>

            <div className="mt-4">
              <StarDisplay rating={Math.round(summary.averageRating)} size="lg" />
            </div>

            <p className="mt-3 text-[11px] text-[#858B80]">
              Based on {summary.totalReviews}{" "}
              {summary.totalReviews === 1 ? "review" : "reviews"}
            </p>
          </div>

          <div className="flex flex-col justify-center gap-3">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = summary.distribution[star] || 0;

              const percentage =
                summary.totalReviews > 0
                  ? (count / summary.totalReviews) * 100
                  : 0;

              return (
                <div key={star} className="flex items-center gap-3">
                  <span className="w-3 text-[11px] text-[#687666]">
                    {star}
                  </span>

                  <Star className="h-3 w-3 fill-[#A58A4A] text-[#A58A4A]" />

                  <div className="h-1.5 flex-1 overflow-hidden bg-[#E9EBE4]">
                    <div
                      className="h-full bg-[#71866D] transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <span className="w-7 text-right text-[10px] tabular-nums text-[#92988B]">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* CUSTOMER REVIEW FORM */}
        {showForm && (
          <div className="mt-9 border border-[#E3E7DE] bg-[#F7F8F3] p-5 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#829078]">
                  {isEditing ? "Your feedback" : "Share your experience"}
                </p>

                <h3 className="mt-2 font-serif text-2xl text-[#293F30]">
                  {isEditing ? "Edit your review" : "Write a review"}
                </h3>
              </div>

              <button
                type="button"
                onClick={resetForm}
                className="flex h-9 w-9 items-center justify-center border border-[#DDE2D8] text-[#697767] transition-colors hover:bg-white"
                aria-label="Close review form"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-7">
              <label className="block text-[10px] font-semibold uppercase tracking-[0.15em] text-[#687666]">
                Your rating
              </label>

              <div className="mt-3">
                <InteractiveStars
                  rating={rating}
                  onChange={setRating}
                />
              </div>

              <label
                htmlFor="review-title"
                className="mt-7 block text-[10px] font-semibold uppercase tracking-[0.15em] text-[#687666]"
              >
                Review title
                <span className="ml-2 font-normal normal-case tracking-normal text-[#A0A698]">
                  (optional)
                </span>
              </label>

              <input
                id="review-title"
                type="text"
                maxLength={100}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Sum up your experience"
                className="mt-3 h-12 w-full border border-[#DDE2D8] bg-[#FCFBF8] px-4 text-[12px] text-[#354637] outline-none transition-colors placeholder:text-[#A1A698] focus:border-[#71866D]"
              />

              <div className="mt-6 flex items-center justify-between gap-3">
                <label
                  htmlFor="review-comment"
                  className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#687666]"
                >
                  Your review
                </label>

                <span className="text-[10px] tabular-nums text-[#9A9F93]">
                  {comment.length}/1500
                </span>
              </div>

              <textarea
                id="review-comment"
                required
                minLength={20}
                maxLength={1500}
                rows={5}
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="Tell us what you liked, how you use it, and what stood out..."
                className="mt-3 w-full resize-y border border-[#DDE2D8] bg-[#FCFBF8] p-4 text-[12px] leading-7 text-[#354637] outline-none transition-colors placeholder:text-[#A1A698] focus:border-[#71866D]"
              />

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  type="submit"
                  disabled={isSaving || comment.trim().length < 20}
                  className="inline-flex h-12 items-center justify-center gap-2 bg-[#293F30] px-7 text-[10px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#1B3022] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSaving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}

                  {isSaving
                    ? "Saving..."
                    : isEditing
                      ? "Update review"
                      : "Publish review"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  disabled={isSaving}
                  className="h-12 border border-[#DDE2D8] px-6 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#687666] transition-colors hover:bg-white disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* CUSTOMER ELIGIBILITY */}
        {isLoaded && isSignedIn && !eligible && !myReview && (
          <div className="mt-8 flex items-start gap-3 border border-[#E7E9E1] bg-[#F7F8F3] p-5">
            <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#84947C]" />

            <div>
              <p className="text-[11px] font-semibold text-[#405541]">
                Reviews from verified customers
              </p>

              <p className="mt-1 text-[11px] leading-6 text-[#858B80]">
                You can share your experience after your order has
                been paid and delivered.
              </p>
            </div>
          </div>
        )}

        {!isLoaded && (
          <div className="mt-8 flex items-center gap-2 text-[11px] text-[#858B80]">
            <Loader2 className="h-4 w-4 animate-spin" />
            Checking review access...
          </div>
        )}

        {/* EXISTING CUSTOMER REVIEW ACTIONS */}
        {isLoaded && isSignedIn && myReview && !showForm && (
          <div className="mt-8 flex flex-col gap-4 border border-[#DDE5D8] bg-[#F3F6F0] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#526D4E]">
                Your review is published
              </p>

              <p className="mt-1 text-[11px] leading-6 text-[#788474]">
                You can update or remove your feedback at any time.
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={startEditing}
                className="inline-flex h-10 items-center gap-2 border border-[#C9D5C4] bg-[#FCFBF8] px-4 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#526D4E] hover:bg-white"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className="inline-flex h-10 items-center gap-2 border border-[#E5D8D1] bg-[#FCFBF8] px-4 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#946B56] hover:bg-white disabled:opacity-50"
              >
                {isDeleting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                Delete
              </button>
            </div>
          </div>
        )}

        {/* REVIEWS LIST */}
        <div className="mt-10">
          <div className="flex items-center justify-between border-b border-[#E7E9E1] pb-4">
            <h3 className="font-serif text-xl text-[#293F30]">
              Customer feedback
            </h3>

            <span className="text-[10px] text-[#92988B]">
              {summary.totalReviews} total
            </span>
          </div>

          {isLoading ? (
            <div className="flex min-h-48 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#71866D]" />
            </div>
          ) : reviews.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center border border-[#E5E9E0] text-[#84947C]">
                <MessageSquareText className="h-6 w-6" strokeWidth={1.3} />
              </div>

              <h4 className="mt-5 font-serif text-xl text-[#293F30]">
                Be the first to share
              </h4>

              <p className="mt-2 max-w-sm text-[11px] leading-6 text-[#92988B]">
                There are no reviews for this product yet. Verified
                customers can share their experience here.
              </p>

              {isLoaded && isSignedIn && eligible && (
                <button
                  type="button"
                  onClick={startNewReview}
                  className="mt-6 border-b border-[#71866D] pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#526D4E]"
                >
                  Write the first review
                </button>
              )}
            </div>
          ) : (
            <div>
              {displayedReviews.map((review, index) => (
                <article
                  key={review._id || `${review.createdAt}-${index}`}
                  className="border-b border-[#E7E9E1] py-7 sm:py-8"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <StarDisplay rating={review.rating} />

                      {review.title && (
                        <h4 className="mt-3 font-serif text-lg text-[#354637]">
                          {review.title}
                        </h4>
                      )}
                    </div>

                    <time
                      dateTime={review.createdAt}
                      className="text-[10px] text-[#9A9F93]"
                    >
                      {formatReviewDate(review.createdAt)}
                    </time>
                  </div>

                  <p className="mt-3 max-w-3xl whitespace-pre-line text-[12px] leading-[2] text-[#777F73]">
                    {review.comment}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <span className="text-[10px] font-semibold text-[#52634F]">
                      EcoSage customer
                    </span>

                    {review.verifiedPurchase && (
                      <span className="inline-flex items-center gap-1.5 border border-[#DCE5D8] bg-[#F0F4ED] px-2.5 py-1 text-[9px] font-medium uppercase tracking-wide text-[#61775A]">
                        <BadgeCheck className="h-3 w-3" />
                        Verified purchase
                      </span>
                    )}
                  </div>
                </article>
              ))}

              {reviews.length > 5 && (
                <div className="pt-7 text-center">
                  <button
                    type="button"
                    onClick={() => setShowAll((previous) => !previous)}
                    className="border-b border-[#71866D] pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#526D4E] transition-colors hover:text-[#293F30]"
                  >
                    {showAll ? "Show fewer reviews" : "View all reviews"}
                  </button>
                </div>
              )}

              {reviews.length === 100 && (
                <p className="mt-5 text-center text-[10px] text-[#92988B]">
                  Showing the latest 100 reviews.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
