import { useState } from 'react';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Sale from './components/Sale.jsx';
import Catalog from './components/Catalog.jsx';
import Bento from './components/Bento.jsx';
import Stores from './components/Stores.jsx';
import Footer from './components/Footer.jsx';
import { QuizModal, QuizSection } from './components/Quiz.jsx';
import { Icon, Out } from './components/ui.jsx';
import { BOT } from './products.js';
import { useProducts } from './store.js';

export default function Site() {
  const { products, loading, error } = useProducts();
  const [quiz, setQuiz] = useState(false);
  if (error) console.error(error);

  return (
    <div className="pb-24 md:pb-0">
      <Header />
      <main id="top">
        <Hero products={products} onQuiz={() => setQuiz(true)} />
        <Sale products={products} />
        <Catalog products={products} loading={loading} />
        <QuizSection products={products} />
        <Bento />
        <Stores />
      </main>
      <Footer />
      <div className="md:hidden fixed inset-x-0 bottom-0 z-40 bg-white border-t border-line px-3 pt-3 flex gap-2.5" style={{ paddingBottom: 'calc(.75rem + env(safe-area-inset-bottom))' }}>
        <button type="button" className="btn-leaf px-4 py-3" onClick={() => setQuiz(true)}><Icon name="gift" />Подбор</button>
        <Out className="btn-primary flex-1 py-3 text-lg" href={BOT}><Icon name="send" />Открыть каталог</Out>
      </div>
      <QuizModal products={products} open={quiz} onClose={() => setQuiz(false)} />
    </div>
  );
}
