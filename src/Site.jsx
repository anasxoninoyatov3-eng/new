import { useEffect, useLayoutEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import Header from './components/Header.jsx';
import BottomNav from './components/BottomNav.jsx';
import Footer from './components/Footer.jsx';
import { QuizModal } from './components/Quiz.jsx';
import CartDrawer from './components/shop/CartDrawer.jsx';
import QuickOrder from './components/shop/QuickOrder.jsx';
import { useProducts } from './db.js';
import { useCart } from './state/cart.jsx';

/* Переход по ссылке «/#раздел» прокручивает к разделу, обычный переход — наверх,
   а «назад» возвращает туда, где покупатель был. */
const positions = new Map();
// Позицию восстанавливаем сами, браузер не должен мешать.
history.scrollRestoration = 'manual';
function useScrollToHash() {
  const { pathname, hash, key } = useLocation();
  const type = useNavigationType();
  const navigate = useNavigate();
  useLayoutEffect(() => {
    let y = window.scrollY;
    const remember = () => { y = window.scrollY; };
    window.addEventListener('scroll', remember, { passive: true });
    return () => { window.removeEventListener('scroll', remember); positions.set(key, y); };
  }, [key]);
  useLayoutEffect(() => {
    // Старый адрес панели.
    // Без return: в Chrome прокрутка возвращает обещание, а эффект принял бы его за функцию очистки.
    const target = hash && document.getElementById(hash.slice(1));
    if (hash.startsWith('#/admin')) navigate('/admin', { replace: true });
    else if (type === 'POP' && positions.has(key)) window.scrollTo({ top: positions.get(key), behavior: 'instant' });
    else if (target) target.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash, key]);
}

/* Общая рамка страниц: шапка, подвал, корзина и окна. */
export default function Site() {
  const { products, loading, error } = useProducts();
  const [quiz, setQuiz] = useState(false);
  const [quick, setQuick] = useState(null);
  useScrollToHash();
  const { keep, setOpen } = useCart();
  const { pathname } = useLocation();
  // Переход на другую страницу закрывает открытые окна.
  useEffect(() => { setQuiz(false); setQuick(null); setOpen(false); }, [pathname]);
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
