import { useState, useEffect, useMemo } from 'react';
import { getProductDetail, addToCart, type Product, type ProductVariant } from '../api/mock';

interface ProductDetailProps {
  productId: string;
  onAddToCartSuccess: (cartCount: number) => void;
}

type PageState = 'loading' | 'error' | 'loaded';

const ProductDetail = ({ productId, onAddToCartSuccess }: ProductDetailProps) => {
  const [pageState, setPageState] = useState<PageState>('loading');
  const [product, setProduct] = useState<Product | null>(null);
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [addToCartState, setAddToCartState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setPageState('loading');
        const data = await getProductDetail(productId);
        setProduct(data);
        if (data.variants.length > 0) {
          setSelectedColor(data.variants[0].color);
          setSelectedSize(data.variants[0].size);
        }
        setPageState('loaded');
      } catch {
        setPageState('error');
      }
    };

    fetchProduct();
  }, [productId]);

  const selectedVariant = useMemo((): ProductVariant | undefined => {
    if (!product) return undefined;
    return product.variants.find(
      (v) => v.color === selectedColor && v.size === selectedSize
    );
  }, [product, selectedColor, selectedSize]);

  const availableColors = useMemo(() => {
    if (!product) return [];
    return [...new Set(product.variants.map((v) => v.color))];
  }, [product]);

  const availableSizes = useMemo(() => {
    if (!product) return [];
    const variantsWithColor = product.variants.filter((v) => v.color === selectedColor);
    return [...new Set(variantsWithColor.map((v) => v.size))];
  }, [product, selectedColor]);

  const handleQuantityChange = (delta: number) => {
    const newQuantity = quantity + delta;
    const maxQuantity = selectedVariant?.stock ?? 1;
    if (newQuantity >= 1 && newQuantity <= maxQuantity) {
      setQuantity(newQuantity);
    }
  };

  const handleAddToCart = async () => {
    if (!product || !selectedVariant || selectedVariant.stock === 0) return;

    setAddToCartState('loading');
    setErrorMessage('');

    try {
      const response = await addToCart({
        productId: product.productId,
        skuId: selectedVariant.skuId,
        quantity,
      });

      if (response.success && response.cartCount) {
        setAddToCartState('success');
        onAddToCartSuccess(response.cartCount);
        
        // 重新获取产品数据以更新库存
        const updatedProduct = await getProductDetail(product.productId);
        setProduct(updatedProduct);
        
        // 如果当前数量超过更新后的库存，调整数量
        const updatedVariant = updatedProduct.variants.find(
          (v) => v.color === selectedColor && v.size === selectedSize
        );
        if (updatedVariant && quantity > updatedVariant.stock) {
          setQuantity(updatedVariant.stock > 0 ? updatedVariant.stock : 1);
        }
        
        setTimeout(() => setAddToCartState('idle'), 3000);
      } else {
        setAddToCartState('error');
        setErrorMessage(response.message || 'Add to cart failed');
      }
    } catch {
      setAddToCartState('error');
      setErrorMessage('Network error, please try again');
    }
  };

  if (pageState === 'loading') {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading product details...</p>
      </div>
    );
  }

  if (pageState === 'error') {
    return (
      <div className="error-container">
        <p className="error-message">Failed to load product details. Please try again later.</p>
      </div>
    );
  }

  if (!product || !selectedVariant) {
    return null;
  }

  const isOutOfStock = selectedVariant.stock === 0;
  const canIncreaseQuantity = quantity < selectedVariant.stock;

  return (
    <div className="product-detail">
      <div className="product-image-container">
        <img
          src={product.images[0]}
          alt={product.name}
          className="product-image"
        />
      </div>
      <div className="product-info">
        <h1 className="product-name">{product.name}</h1>
        <p className="product-description">{product.description}</p>
        <div className="price-section">
          <span className="price">¥{selectedVariant.price.toLocaleString()}</span>
        </div>
        <div className="stock-section">
          <span className={`stock-status ${isOutOfStock ? 'out-of-stock' : 'in-stock'}`}>
            {isOutOfStock ? 'Out of Stock' : `In Stock - ${selectedVariant.stock} available`}
          </span>
        </div>
        <div className="variants-section">
          <div className="variant-group">
            <span className="variant-label">Color:</span>
            <div className="variant-options">
              {availableColors.map((color) => (
                <button
                  key={color}
                  className={`variant-option ${selectedColor === color ? 'selected' : ''}`}
                  onClick={() => {
                    setSelectedColor(color);
                    const sizes = availableSizes;
                    if (sizes.length > 0 && !sizes.includes(selectedSize)) {
                      setSelectedSize(sizes[0]);
                    }
                    setQuantity(1);
                  }}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>
          <div className="variant-group">
            <span className="variant-label">Size:</span>
            <div className="variant-options">
              {availableSizes.map((size) => (
                <button
                  key={size}
                  className={`variant-option ${selectedSize === size ? 'selected' : ''}`}
                  onClick={() => {
                    setSelectedSize(size);
                    setQuantity(1);
                  }}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="quantity-section">
          <span className="quantity-label">Quantity:</span>
          <div className="quantity-controls">
            <button
              className="quantity-button"
              onClick={() => handleQuantityChange(-1)}
              disabled={quantity <= 1}
            >
              -
            </button>
            <span className="quantity-value">{quantity}</span>
            <button
              className="quantity-button"
              onClick={() => handleQuantityChange(1)}
              disabled={!canIncreaseQuantity}
            >
              +
            </button>
          </div>
        </div>
        <button
          className={`add-to-cart-button ${
            isOutOfStock ? 'disabled' : ''
          } ${addToCartState === 'loading' ? 'loading' : ''} ${addToCartState === 'success' ? 'success' : ''}`}
          onClick={handleAddToCart}
          disabled={isOutOfStock || addToCartState === 'loading'}
        >
          {addToCartState === 'loading' && <span className="button-spinner"></span>}
          {addToCartState === 'success' ? 'Added!' : 'Add to Cart'}
        </button>
        {addToCartState === 'error' && (
          <p className="add-to-cart-error">{errorMessage}</p>
        )}
        {addToCartState === 'success' && (
          <p className="add-to-cart-success">Successfully added to cart!</p>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;