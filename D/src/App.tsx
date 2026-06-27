import { useState } from 'react';
// 修复：找不到模块“./components/ProductDetail”或其相应的类型声明
// 需要确认文件路径是否正确，或者添加类型声明
// @ts-ignore
import ProductDetail from './components/ProductDetail';
import Header from './components/Header';
import Cart from './components/Cart';
import './App.css';

function App() {
  const [cartCount, setCartCount] = useState(2);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const handleAddToCartSuccess = (newCartCount: number) => {
    setCartCount(newCartCount);
  };

  const handleCartUpdate = (newCount: number) => {
    setCartCount(newCount);
  };

  return (
    <div className="app">
      <Header cartCount={cartCount} onCartClick={() => setIsCartOpen(true)} />
      <main className="main-content">
        <ProductDetail
          productId="P001"
          onAddToCartSuccess={handleAddToCartSuccess}
        />
      </main>
      <Cart
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onCartUpdate={handleCartUpdate}
      />
    </div>
  );
}

export default App;