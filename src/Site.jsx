import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Header from './components/Header.jsx';
import BottomNav from './components/BottomNav.jsx';
import Footer from './components/Footer.jsx';
import { QuizModal } from './components/Quiz.jsx';
import CartDrawer from './components/shop/CartDrawer.jsx';
import QuickOrder from './components/shop/QuickOrder.jsx';
import { useProducts } from './db.js';
import { useCart } from './state/cart.jsx';

/* Переход по ссылке «/#раздел» прокручивает к разделу, обычный переход — наверх. */
function useScrollToHash() {
  const { pathname, hash, key } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    // Старый адрес панели.
    if (hash.startsWith('#/admin')) return navigate('/admin', { replace: true });
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash, key]);
}

/* Общая рамка страниц: шапка, подвал, корзина и окна. */
export default function Site() {
  const { products, loading, error } = useProducts();
  const [quiz, setQuiz] = useState(false);
  const [quick, setQuick] = useState(null);
  useScrollToHash();
  const { keep } = useCart();
  useEffect(() => { if (!loading && !error) keep(new Set(products.map(p => p.id))); }, [products, loading, error]);
  if (error) console.error(error);
  const openQuick = product => { setQuiz(false); setQuick(product); };

  return (
    <div className="pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
      <Header />
      <main id="top">
        <Outlet context={{ products, loading, openQuick, openQuiz: () => setQuiz(true) }} />
      </main>
      <Footer />
      <QuizModal products={products} onQuick={openQuick} open={quiz} onClose={() => setQuiz(false)} />
      <CartDrawer products={products} />
      <QuickOrder product={quick} onClose={() => setQuick(null)} />
      <BottomNav />
    </div>
  );
}
