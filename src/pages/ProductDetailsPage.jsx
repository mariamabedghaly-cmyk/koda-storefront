
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import {
  Minus,
  Plus,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';

import ReviewsSection from '../components/reviews/ReviewsSection';
import { API } from '../API';
import { useAuth } from '../context/AuthContext';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://e-commerce-api-3wara.vercel.app';

function formatPrice(value) {
  return `${Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} EGP`;
}

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isZoomed, setIsZoomed] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await axios.get(`${API_BASE_URL}/products/${id}`);

        setProduct(response.data.product);
        setSelectedImage(0);
        setQuantity(1);
      } catch (err) {
        setError('Failed to load product details.');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsZoomed(false);
      }
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center text-gray-500">
        Loading product details...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="py-20 text-center text-red-600">
        {error || 'Product not found.'}
      </div>
    );
  }

  const images = product.images || [];
  const currentImage = images[selectedImage]?.url;

  const discountPercentage =
    product.discountPrice && product.price
      ? Math.round(
          ((product.price - product.discountPrice) / product.price) * 100
        )
      : 0;

  const increaseQuantity = () => {
    if (quantity < product.stock) {
      setQuantity(quantity + 1);
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const addToCart = async () => {
    if (!token) {
      navigate('/login', { state: { from: `/products/${id}` } });
      return;
    }

    setAddingToCart(true);

    try {
      await API.post('/carts/items', { productId: product._id, quantity });
      toast.success(`${quantity} x ${product.name} added to your cart`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not add this product to your cart');
    } finally {
      setAddingToCart(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

        {/* Product Images */}
        <div>
          <div className="relative bg-white rounded-xl border p-6">

            {currentImage ? (
              <img
                src={currentImage}
                alt={product.name}
                onClick={() => setIsZoomed(true)}
                className="w-full h-80 object-contain cursor-zoom-in"
              />
            ) : (
              <div className="h-80 flex items-center justify-center text-gray-400">
                No image available
              </div>
            )}

            {images.length > 1 && (
              <>
                <button
                  onClick={() =>
                    setSelectedImage(
                      selectedImage === 0
                        ? images.length - 1
                        : selectedImage - 1
                    )
                  }
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-white shadow rounded-full p-2"
                  aria-label="Previous image"
                >
                  <ChevronLeft size={20} />
                </button>

                <button
                  onClick={() =>
                    setSelectedImage(
                      selectedImage === images.length - 1
                        ? 0
                        : selectedImage + 1
                    )
                  }
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-white shadow rounded-full p-2"
                  aria-label="Next image"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 mt-4 flex-wrap">
              {images.map((image, index) => (
                <button
                  key={image.public_id || index}
                  onClick={() => setSelectedImage(index)}
                  className={`border rounded-lg p-2 ${
                    selectedImage === index
                      ? 'border-blue-600'
                      : 'border-gray-200'
                  }`}
                >
                  <img
                    src={image.url}
                    alt={`${product.name} ${index + 1}`}
                    className="w-16 h-16 object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Information */}
        <div>
          <p className="text-sm text-gray-500 uppercase mb-2">
            {product.category}
          </p>

          <h1 className="text-3xl font-bold text-gray-900 mb-3">
            {product.name}
          </h1>

          <p className="text-gray-600 leading-7 mb-5">
            {product.shortDescription}
          </p>

          <div className="flex items-center gap-3 mb-5">
            <span className="text-3xl font-bold text-gray-900">
              {formatPrice(product.discountPrice ?? product.price)}
            </span>

            {product.discountPrice &&
              product.discountPrice < product.price && (
                <>
                  <span className="text-lg text-gray-400 line-through">
                    {formatPrice(product.price)}
                  </span>

                  <span className="bg-red-100 text-red-600 text-sm font-semibold px-3 py-1 rounded-full">
                    {discountPercentage}% OFF
                  </span>
                </>
              )}
          </div>

          <div className="space-y-3 border-y py-5 mb-5">
            <p>
              <span className="font-semibold">Availability:</span>{' '}
              {product.stock > 0 ? (
                <span className="text-green-600">
                  In Stock ({product.stock} available)
                </span>
              ) : (
                <span className="text-red-600">Out of Stock</span>
              )}
            </p>

            {product.sku && (
              <p>
                <span className="font-semibold">SKU:</span> {product.sku}
              </p>
            )}

            <p>
              <span className="font-semibold">Rating:</span>{' '}
              {product.averageRating || 0} / 5 ({product.numReviews || 0} reviews)
            </p>
          </div>

          <p className="text-gray-700 leading-7 mb-6">
            {product.description}
          </p>

          <div className="flex items-center gap-4 mb-6">
            <span className="font-semibold">Quantity:</span>

            <div className="flex items-center border rounded-lg">
              <button
                onClick={decreaseQuantity}
                disabled={quantity <= 1}
                className="p-3 disabled:opacity-40"
                aria-label="Decrease quantity"
              >
                <Minus size={16} />
              </button>

              <span className="px-4 font-semibold">{quantity}</span>

              <button
                onClick={increaseQuantity}
                disabled={quantity >= product.stock}
                className="p-3 disabled:opacity-40"
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          <button
            onClick={addToCart}
            disabled={product.stock <= 0 || addingToCart}
            className="w-full md:w-auto flex items-center justify-center gap-2 bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            <ShoppingCart size={20} />
            {product.stock <= 0 ? 'Out of Stock' : addingToCart ? 'Adding...' : 'Add to Cart'}
          </button>
        </div>
      </div>

      {/* Reviews Section */}
      <ReviewsSection
        product={product}
        onReviewAdded={(data) => {
          setProduct((prev) => ({
            ...prev,
            reviews: [...(prev.reviews || []), data.review],
            averageRating: data.averageRating,
            numReviews: data.numReviews
          }));
        }}
      />

      {/* Image Zoom Modal */}
      {isZoomed && currentImage && (
        <div
          onClick={() => setIsZoomed(false)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
        >
          <button
            onClick={() => setIsZoomed(false)}
            className="absolute top-5 right-5 text-white bg-white/20 hover:bg-white/30 rounded-full p-3"
            aria-label="Close image zoom"
          >
            <X size={24} />
          </button>

          <img
            src={currentImage}
            alt={product.name}
            onClick={(event) => event.stopPropagation()}
            className="max-w-full max-h-[90vh] object-contain cursor-zoom-out"
          />
        </div>
      )}
    </div>
  );
}
