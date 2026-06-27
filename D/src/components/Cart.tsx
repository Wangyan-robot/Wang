import { useState, useEffect } from 'react';
import { getCart, updateCartItem, removeCartItem, type CartItem } from '../api/mock';

interface CartProps {
  isOpen: boolean;
  onClose: () => void;
  onCartUpdate: (count: number) => void;
}

const Cart = ({ isOpen, onClose, onCartUpdate }: CartProps) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [totalPrice, setTotalPrice] = useState(0);

  useEffect(() => {
    if (isOpen) {
      fetchCart();
    }
  }, [isOpen]);

  const fetchCart = async () => {
    const response = await getCart();
    if (response.success) {
      setItems(response.items);
      setTotalPrice(response.totalPrice);
    }
  };

  const handleQuantityChange = async (cartItemId: string, delta: number) => {
    const item = items.find((i) => i.cartItemId === cartItemId);
    if (!item) return;

    const newQuantity = item.quantity + delta;
    if (newQuantity < 1) return;

    const response = await updateCartItem(cartItemId, newQuantity);
    if (response.success) {
      setItems(response.items);
      setTotalPrice(response.totalPrice);
      onCartUpdate(response.totalCount);
    }
  };

  const handleRemoveItem = async (cartItemId: string) => {
    const response = await removeCartItem(cartItemId);
    if (response.success) {
      setItems(response.items);
      setTotalPrice(response.totalPrice);
      onCartUpdate(response.totalCount);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="cart-overlay" onClick={onClose}>
      <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="cart-header">
          <h2>Shopping Cart</h2>
          <button className="cart-close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="cart-items">
          {items.length === 0 ? (
            <div className="cart-empty">Your cart is empty</div>
          ) : (
            items.map((item) => (
              <div key={item.cartItemId} className="cart-item">
                <img src={item.image} alt={item.productName} className="cart-item-image" />
                <div className="cart-item-info">
                  <h3 className="cart-item-name">{item.productName}</h3>
                  <p className="cart-item-variant">{item.color} / {item.size}</p>
                  <p className="cart-item-price">¥{item.price.toLocaleString()}</p>
                </div>
                <div className="cart-item-controls">
                  <div className="cart-quantity-controls">
                    <button
                      className="cart-quantity-button"
                      onClick={() => handleQuantityChange(item.cartItemId, -1)}
                    >
                      -
                    </button>
                    <span className="cart-quantity-value">{item.quantity}</span>
                    <button
                      className="cart-quantity-button"
                      onClick={() => handleQuantityChange(item.cartItemId, 1)}
                    >
                      +
                    </button>
                  </div>
                  <button
                    className="cart-remove-button"
                    onClick={() => handleRemoveItem(item.cartItemId)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="cart-footer">
            <div className="cart-total">
              <span>Total:</span>
              <span className="cart-total-price">¥{totalPrice.toLocaleString()}</span>
            </div>
            <button className="cart-checkout-button">Checkout</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;