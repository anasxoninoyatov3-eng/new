import { useState } from 'react';
import Header from './components/Header.jsx';
import BottomNav from './components/BottomNav.jsx';
import Hero from './components/Hero.jsx';
import Sale from './components/Sale.jsx';
import Catalog from './components/Catalog.jsx';
import Bento from './components/Bento.jsx';
import Stores from './components/Stores.jsx';
import Footer from './components/Footer.jsx';
import { QuizModal, QuizSection } from './components/Quiz.jsx';
import CartDrawer from './components/shop/CartDrawer.jsx';
import QuickOrder from './components/shop/QuickOrder.jsx';
import Account from './components/shop/Account.jsx';
import { useProducts } from './db.js';

export default function Site() {
  const { products, loading, error } = useProducts();
  const [quiz, setQuiz] = useState(false);
  const [account, setAccount] = useState(false);
  const [quick, setQuick] = useState(null);
  if (error) console.error(error);
  const openQuick = product => { setQuiz(false); setQuick(product); };

  return (
    <div className="pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
      <Header onAccount={() => setAccount(true)} />
      <main id="top">
        <Hero products={products} onQuiz={() => setQuiz(true)} />
        <Sale products={products} onQuick={openQuick} />
        <Catalog products={products} loading={loading} onQuick={openQuick} />
        <QuizSection products={products} onQuick={openQuick} />
        <Bento />
        <Stores />
      </main>
      <Footer />
      <QuizModal products={products} onQuick={openQuick} open={quiz} onClose={() => setQuiz(false)} />
      <CartDrawer products={products} />
      <QuickOrder product={quick} onClose={() => setQuick(null)} />
      <Account products={products} open={account} onClose={() => setAccount(false)} />
      <BottomNav onAccount={() => setAccount(true)} />
    </div>
  );
}
