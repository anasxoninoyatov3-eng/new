import { useOutletContext } from 'react-router-dom';
import Hero from '../components/Hero.jsx';
import Sale from '../components/Sale.jsx';
import Catalog from '../components/Catalog.jsx';
import Bento from '../components/Bento.jsx';
import Stores from '../components/Stores.jsx';
import { QuizSection } from '../components/Quiz.jsx';

export default function Home() {
  const { products, loading, openQuick, openQuiz } = useOutletContext();
  return (
    <>
      <Hero products={products} onQuiz={openQuiz} />
      <Sale products={products} onQuick={openQuick} />
      <Catalog products={products} loading={loading} onQuick={openQuick} />
      <QuizSection products={products} onQuick={openQuick} />
      <Bento />
      <Stores />
    </>
  );
}
