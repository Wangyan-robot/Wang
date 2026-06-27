export interface ProductVariant {
  skuId: string;
  color: string;
  size: string;
  price: number;
  stock: number;
}

export interface Product {
  productId: string;
  name: string;
  description: string;
  images: string[];
  variants: ProductVariant[];
}

export interface AddToCartRequest {
  productId: string;
  skuId: string;
  quantity: number;
}

export interface AddToCartResponse {
  success: boolean;
  cartCount?: number;
  message?: string;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  skuId: string;
  productName: string;
  color: string;
  size: string;
  price: number;
  quantity: number;
  image: string;
}

export interface CartResponse {
  success: boolean;
  items: CartItem[];
  totalCount: number;
  totalPrice: number;
}

const mockProducts: Record<string, Product> = {
  'P001': {
    productId: 'P001',
    name: 'Premium Wireless Headphones',
    description: 'Experience premium sound quality with our wireless headphones. Features active noise cancellation, 40-hour battery life, and premium comfort for all-day wear. Perfect for music lovers and professionals alike.',
    images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=premium%20wireless%20headphones%20black%20modern%20design%20product%20photo%20white%20background&image_size=square_hd'],
    variants: [
      { skuId: 'SKU-001', color: 'Black', size: '128GB', price: 1299, stock: 10 },
      { skuId: 'SKU-002', color: 'Black', size: '256GB', price: 1599, stock: 5 },
      { skuId: 'SKU-003', color: 'White', size: '128GB', price: 1299, stock: 0 },
      { skuId: 'SKU-004', color: 'White', size: '256GB', price: 1599, stock: 8 },
    ],
  },
};

let mockCartCount = 2;

const mockCartItems: CartItem[] = [];

export const getProductDetail = async (productId: string): Promise<Product> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const product = mockProducts[productId];
      if (product) {
        resolve(product);
      } else {
        reject(new Error('Product not found'));
      }
    }, 800);
  });
};

export const addToCart = async (data: AddToCartRequest): Promise<AddToCartResponse> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const product = mockProducts[data.productId];
      if (!product) {
        resolve({ success: false, message: 'Product not found' });
        return;
      }

      const variant = product.variants.find((v) => v.skuId === data.skuId);
      if (!variant) {
        resolve({ success: false, message: 'Variant not found' });
        return;
      }

      if (data.quantity > variant.stock) {
        resolve({ success: false, message: 'Insufficient stock' });
        return;
      }

      if (Math.random() < 0.1) {
        resolve({ success: false, message: 'Network error, please try again' });
        return;
      }

      variant.stock -= data.quantity;

      const existingItem = mockCartItems.find(
        (item) => item.skuId === data.skuId
      );

      if (existingItem) {
        existingItem.quantity += data.quantity;
      } else {
        mockCartItems.push({
          cartItemId: `CI-${Date.now()}`,
          productId: product.productId,
          skuId: variant.skuId,
          productName: product.name,
          color: variant.color,
          size: variant.size,
          price: variant.price,
          quantity: data.quantity,
          image: product.images[0],
        });
      }

      mockCartCount += data.quantity;
      resolve({ success: true, cartCount: mockCartCount });
    }, 500);
  });
};

export const getCart = async (): Promise<CartResponse> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const totalCount = mockCartItems.reduce((sum, item) => sum + item.quantity, 0);
      const totalPrice = mockCartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      resolve({
        success: true,
        items: mockCartItems,
        totalCount,
        totalPrice,
      });
    }, 300);
  });
};

export const updateCartItem = async (
  cartItemId: string,
  quantity: number
): Promise<CartResponse> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const itemIndex = mockCartItems.findIndex((item) => item.cartItemId === cartItemId);
      if (itemIndex === -1) {
        resolve({ success: false, items: [], totalCount: 0, totalPrice: 0 });
        return;
      }

      if (quantity <= 0) {
        mockCartItems.splice(itemIndex, 1);
      } else {
        const product = mockProducts[mockCartItems[itemIndex].productId];
        if (!product) {
          resolve({ success: false, items: [], totalCount: 0, totalPrice: 0 });
          return;
        }

        const variant = product.variants.find(
          (v) => v.skuId === mockCartItems[itemIndex].skuId
        );
        if (!variant || quantity > variant.stock + mockCartItems[itemIndex].quantity) {
          resolve({ success: false, items: [], totalCount: 0, totalPrice: 0 });
          return;
        }

        mockCartItems[itemIndex].quantity = quantity;
      }

      const totalCount = mockCartItems.reduce((sum, item) => sum + item.quantity, 0);
      const totalPrice = mockCartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      mockCartCount = totalCount;

      resolve({
        success: true,
        items: mockCartItems,
        totalCount,
        totalPrice,
      });
    }, 300);
  });
};

export const removeCartItem = async (cartItemId: string): Promise<CartResponse> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const itemIndex = mockCartItems.findIndex((item) => item.cartItemId === cartItemId);
      if (itemIndex === -1) {
        resolve({ success: false, items: [], totalCount: 0, totalPrice: 0 });
        return;
      }

      mockCartItems.splice(itemIndex, 1);

      const totalCount = mockCartItems.reduce((sum, item) => sum + item.quantity, 0);
      const totalPrice = mockCartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      mockCartCount = totalCount;

      resolve({
        success: true,
        items: mockCartItems,
        totalCount,
        totalPrice,
      });
    }, 300);
  });
};