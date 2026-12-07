
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
} from 'lucide-react';

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  actionLoading = false,
}) {
  if (!isOpen) return null;

  const items = cart?.items || [];

  const getProductId = (item) => {
    if (typeof item.product === 'string') {
      return item.product;
    }

    return item.product?._id || item._id;
  };

  const formatPrice = (price) =>
    `EGP ${Number(price || 0).toFixed(2)}`;

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Close cart"
        onClick={onClose}
        className="absolute inset-0 bg-black/40"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-xl flex flex-col"
      >
        <div className="flex items-center justify-between p-5 border-b">
          <div className="flex items-center gap-2">
            <ShoppingCart size={22} />
            <h2 className="text-xl font-bold">Your Cart</h2>
            <span className="text-gray-500">
              ({cart?.itemCount || 0})
            </span>
          </div>

          <button
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-full hover:bg-gray-100"
          >
            <X size={21} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingCart
                size={45}
                className="mx-auto text-gray-300 mb-4"
              />
              <p className="text-gray-500">
                Your cart is empty.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {items.map((item) => (
                <div
                  key={item._id || getProductId(item)}
                  className="flex gap-4 border-b pb-5"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-20 h-20 object-contain rounded-lg bg-gray-50"
                  />

                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">
                      {item.name}
                    </h3>

                    <p className="text-indigo-600 font-bold mt-1">
                      {formatPrice(item.price)}
                    </p>

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border rounded-lg">
                        <button
                          onClick={() =>
                            onUpdateQuantity(item, item.quantity - 1)
                          }
                          disabled={actionLoading || item.quantity <= 1}
                          aria-label="Decrease quantity"
                          className="p-1.5 hover:bg-gray-100 disabled:opacity-40"
                        >
                          <Minus size={14} />
                        </button>

                        <span className="px-3 text-sm">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() =>
                            onUpdateQuantity(item, item.quantity + 1)
                          }
                          disabled={actionLoading}
                          aria-label="Increase quantity"
                          className="p-1.5 hover:bg-gray-100 disabled:opacity-40"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <button
                        onClick={() => onRemoveItem(item)}
                        disabled={actionLoading}
                        aria-label={`Remove ${item.name}`}
                        className="text-red-500 hover:text-red-700 disabled:opacity-40"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t p-5">
          <div className="flex justify-between mb-2 text-gray-600">
            <span>Subtotal</span>
            <span>{formatPrice(cart?.subtotal)}</span>
          </div>

          <div className="flex justify-between mb-4 text-green-600">
            <span>Discount</span>
            <span>- {formatPrice(cart?.discountAmount)}</span>
          </div>

          <div className="flex justify-between text-lg font-bold mb-5">
            <span>Total</span>
            <span className="text-indigo-600">
              {formatPrice(cart?.total)}
            </span>
          </div>

          <button
            onClick={onCheckout}
            disabled={actionLoading || items.length === 0}
            className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50"
          >
            Proceed to Checkout
          </button>
        </div>
      </aside>
    </div>
  );
}
