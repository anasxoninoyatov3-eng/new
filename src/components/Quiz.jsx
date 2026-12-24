import { useId, useState } from 'react';
import ProductCard from './ProductCard.jsx';
import { Mascot, Modal, Out } from './ui.jsx';
import { useLang } from '../i18n.jsx';
import { AGES, BOT, BUDGETS, recommend } from '../products.js';

function Quiz({ products, onQuick }) {
  const { t } = useLang();
  const id = useId();
  const [a, setA] = useState({});
  const [step, setStep] = useState(0);
  const questions = [
    ['gender', t('Для кого подарок?', 'Sovg‘a kimga?'), [['boy', t('Мальчику', 'O‘g‘il bolaga')], ['girl', t('Девочке', 'Qiz bolaga')], ['any', t('Не важно', 'Farqi yo‘q')]]],
    ['age', t('Сколько лет ребёнку?', 'Bola necha yoshda?'), AGES.slice(1).map(([k, ru, uz]) => [k, t(ru, uz)])],
    ['budget', t('Какой бюджет?', 'Byudjet qancha?'), Object.entries(BUDGETS).map(([k, v]) => [k, t(...v)])]
  ];
  const done = step === questions.length;
  const found = done ? recommend(products, a) : [];
  const question = questions[step];

  return (
    <div aria-live="polite">
      <div className="flex gap-2 mb-5" aria-hidden="true">{questions.map((_, i) => <span key={i} className={`h-2 flex-1 rounded-full ${i < step ? 'bg-mandarin' : 'bg-line'}`} />)}</div>
      {!done && (
        <fieldset>
          <legend className="font-display font-extrabold text-xl mb-4">{step + 1}/3. {question[1]}</legend>
          <div className="grid sm:grid-cols-2 gap-3">
            {question[2].map(([value, label]) => (
              <button key={id + value} type="button" className={`${a[question[0]] === value ? 'btn-primary' : 'btn-plain'} min-h-14 text-lg`} onClick={() => { setA({ ...a, [question[0]]: value }); setStep(step + 1); }}>{label}</button>
            ))}
          </div>
        </fieldset>
      )}
      {done && (found.length ? (
        <>
          <p className="font-display font-extrabold text-xl mb-4">{t('Ваша подборка', 'Siz uchun tanlov')}</p>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">{found.map(p => <ProductCard key={p.id} product={p} onQuick={onQuick} />)}</div>
        </>
      ) : (
        <div className="rounded-3xl bg-leaf-tint p-6 text-center">
          <p className="font-display font-extrabold text-xl">{t('Для этого возраста подберём лично', 'Bu yosh uchun shaxsan tanlab beramiz')}</p>
          <Out className="btn-primary mt-4 px-5 py-3" href={BOT}>{t('Спросить в боте', 'Botda so‘rash')}</Out>
        </div>
      ))}
      {step > 0 && <button type="button" className="mt-3 min-h-11 text-sm font-bold underline" onClick={() => setStep(done ? 0 : step - 1)}>{done ? t('Начать заново', 'Qaytadan') : t('Назад', 'Orqaga')}</button>}
    </div>
  );
}

export function QuizSection({ products, onQuick }) {
  const { t } = useLang();
  return (
    <section id="quiz" className="bg-sand border-y border-line">
      <div className="mx-auto max-w-7xl px-3 sm:px-6 py-8 md:py-16">
        <div className="flex items-center gap-4"><Mascot className="hidden sm:block w-24 h-24" /><h2 className="h2">{t('Подбор подарка за 30 секунд', '30 soniyada sovg‘a tanlash')}</h2></div>
        <div className="card p-4 sm:p-8 mt-5 md:mt-7"><Quiz products={products} onQuick={onQuick} /></div>
      </div>
    </section>
  );
}

export function QuizModal({ products, onQuick, open, onClose }) {
  const { t } = useLang();
  return <Modal open={open} onClose={onClose} title={t('Подарок за 30 секунд', '30 soniyada sovg‘a')}><Quiz products={products} onQuick={onQuick} /></Modal>;
}
