
import { useState } from 'react';
import axios from 'axios';
import { Star } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://e-commerce-api-3wara.vercel.app';

export default function ReviewsSection({ product, onReviewAdded }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const reviews = product?.reviews || [];
  const averageRating = Number(product?.averageRating) || 0;
  const numReviews = Number(product?.numReviews) || 0;

  const ratingCounts = [5, 4, 3, 2, 1].map((value) => ({
    rating: value,
    count: reviews.filter(
      (review) => Number(review.rating) === value
    ).length
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    const token = localStorage.getItem('token');

    if (!token) {
      setError('Please login to submit a review.');
      setSuccess('');
      return;
    }

    if (!comment.trim()) {
      setError('Please write your review.');
      setSuccess('');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      setSuccess('');

      const response = await axios.post(
        `${API_BASE_URL}/products/${product._id}/reviews`,
        {
          rating,
          comment: comment.trim()
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.data.success) {
        onReviewAdded(response.data);

        setComment('');
        setRating(5);
        setSuccess('Your review was added successfully!');
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to submit your review.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mt-12 border-t pt-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Customer Reviews
      </h2>

      {/* Rating Summary */}
      <div className="bg-white border rounded-xl p-6 mb-8">
        <div className="flex flex-col md:flex-row gap-8 items-center">
          <div className="text-center min-w-36">
            <p className="text-5xl font-bold text-gray-900">
              {averageRating.toFixed(1)}
            </p>

            <div className="flex justify-center my-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={18}
                  className={
                    star <= Math.round(averageRating)
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-300'
                  }
                />
              ))}
            </div>

            <p className="text-sm text-gray-500">
              {numReviews} customer reviews
            </p>
          </div>

          <div className="flex-1 w-full space-y-3">
            {ratingCounts.map(({ rating, count }) => {
              const percentage =
                numReviews > 0
                  ? (count / numReviews) * 100
                  : 0;

              return (
                <div
                  key={rating}
                  className="flex items-center gap-3"
                >
                  <span className="text-sm text-gray-600 w-12">
                    {rating} stars
                  </span>

                  <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-yellow-400 h-full rounded-full"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <span className="text-sm text-gray-500 w-8 text-right">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Add Review Form */}
      <div className="bg-white border rounded-xl p-6 mb-8">
        <h3 className="text-xl font-semibold mb-5">
          Write a Review
        </h3>

        <form onSubmit={handleSubmit}>
          <div className="mb-5">
            <label className="block font-medium mb-2">
              Your Rating
            </label>

            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} stars`}
                  aria-pressed={rating === star}
                  className="cursor-pointer"
                >
                  <Star
                    size={28}
                    className={
                      star <= rating
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    }
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="mb-5">
            <label
              htmlFor="review-comment"
              className="block font-medium mb-2"
            >
              Your Review
            </label>

            <textarea
              id="review-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with this product..."
              rows={4}
              maxLength={1000}
              required
              className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
            />

            <p className="text-xs text-gray-500 mt-1">
              {comment.length}/1000 characters
            </p>
          </div>

          {error && (
            <p role="alert" className="text-red-600 text-sm mb-4">
              {error}
            </p>
          )}

          {success && (
            <p role="status" className="text-green-600 text-sm mb-4">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400"
          >
            {submitting ? 'Submitting...' : 'Submit Review'}
          </button>
        </form>
      </div>

      {/* Reviews List */}
      <div className="space-y-5">
        {reviews.length > 0 ? (
          reviews.map((review) => (
            <div
              key={review._id}
              className="bg-white border rounded-xl p-5"
            >
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {review.username || 'Customer'}
                  </h3>

                  <div className="flex items-center gap-1 mt-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={16}
                        className={
                          star <= review.rating
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }
                      />
                    ))}
                  </div>
                </div>

                <span className="text-sm text-gray-500">
                  {new Date(review.createdAt).toLocaleDateString()}
                </span>
              </div>

              <p className="text-gray-600 mt-4 leading-7">
                {review.comment}
              </p>
            </div>
          ))
        ) : (
          <p className="text-gray-500 text-center py-8">
            No reviews yet. Be the first to review this product!
          </p>
        )}
      </div>
    </section>
  );
}
