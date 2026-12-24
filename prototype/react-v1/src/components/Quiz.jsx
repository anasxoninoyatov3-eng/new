import { useEffect, useId, useRef, useState } from 'react';
import { Icon, Mascot, Out, ToyImage } from './ui.jsx';
import { AGES, BOT, BUDGETS, INTERESTS, ageLabel, budgetOf, linkOf, money, pick, priceOf } from '../products.js';

const QUESTIONS = [
  ['age', '1. Сколько лет ребёнку?', AGES.slice(1)],
  ['budget', '2. Какой бюджет?', Object.entries(BUDGETS)],
  ['interest', '3. Что ему нравится?', Object.entries(INTERESTS)]
];

function Result({ product, budget, interest }) {
  if (!product) {
    return (
      <div className="rounded-3xl bg-leaf-tint p-5 text-center">
        <p className="font-display font-extrabold text-xl">Для этого возраста подберём лично</p>
        <p className="mt-2 text-sm text-soft">Напишите консультанту — он предложит безопасные варианты.</p>
        <Out className="btn-primary mt-4 px-5 py-3" href={BOT}>Спросить в @Kinderin_bot</Out>
      </div>
    );
  }
  const sameBudget = budgetOf(priceOf(product)) === budget;
  const sameLike = product.interests?.includes(interest);
  return (
    <div className="rounded-3xl bg-leaf-tint p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center">
      <div className="w-full sm:w-44 h-36 shrink-0 rounded-2xl bg-white p-2"><ToyImage product={product} /></div>
      <div className="flex-1">
        <p className="text-sm font-extrabold text-leaf-deep">{sameBudget && sameLike ? 'Отличный вариант для вас' : 'Ближайший вариант по возрасту'}</p>
        <h3 className="font-display font-bold text-2xl leading-tight mt-0.5">{product.name}</h3>
        <p className="text-sm text-soft mt-1">{[ageLabel(product), product.benefit].filter(Boolean).join(' • ')}</p>
        <p className="font-display font-bold text-xl mt-2">{money(priceOf(product))}</p>
        {!(sameBudget && sameLike) && <p className="text-xs font-semibold text-soft mt-1">{!sameBudget ? 'В этом бюджете здесь пока нет варианта по возрасту — спросите в боте.' : 'По интересу совпадение неполное — консультант в боте предложит другие.'}</p>}
        <Out className="btn-primary mt-3 px-5 py-2.5 w-full sm:w-auto" href={linkOf(product)}>Заказать в @Kinderin_bot</Out>
      </div>
    </div>
  );
}

function Quiz({ products }) {
  const id = useId();
  const [answers, setAnswers] = useState({});
  const left = QUESTIONS.filter(([key]) => !answers[key]).length;
  return (
    <>
      {QUESTIONS.map(([key, title, options]) => (
        <fieldset key={key} className="mb-5">
          <legend className="font-display font-semibold text-lg mb-2.5">{title}</legend>
          <div className="flex flex-wrap gap-2">
            {options.map(([value, label]) => (
              <label key={value} className="cursor-pointer">
                <input type="radio" className="peer sr-only" name={id + key} checked={answers[key] === value} onChange={() => setAnswers({ ...answers, [key]: value })} />
                <span className="block rounded-2xl border-2 border-b-4 border-line bg-white px-4 py-2 font-bold text-sm sm:text-[15px] peer-checked:bg-mandarin peer-checked:border-mandarin-deep peer-checked:text-white">{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <div aria-live="polite">
        {left
          ? <p className="rounded-3xl border-2 border-dashed border-line p-5 text-center text-soft font-semibold">Осталось ответить: {left} из 3</p>
          : <Result product={pick(products, answers.age, answers.budget, answers.interest)} budget={answers.budget} interest={answers.interest} />}
      </div>
    </>
  );
}

export function QuizSection({ products }) {
  return (
    <section id="quiz" className="bg-sand border-y border-line">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 lg:py-20 grid lg:grid-cols-[.7fr_1.3fr] gap-8 lg:gap-12 items-start">
        <div>
          <h2 className="h2">Помощник выбора подарка</h2>
          <p className="mt-4 text-lg text-soft">Три коротких вопроса — и вы увидите игрушку, которая подходит по возрасту, бюджету и интересам.</p>
          <Mascot className="bob hidden lg:block w-44 h-44 mt-8" />
        </div>
        <div className="card p-5 sm:p-8"><Quiz products={products} /></div>
      </div>
    </section>
  );
}

export function QuizModal({ products, open, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    if (open && !ref.current.open) ref.current.showModal();
    if (!open && ref.current.open) ref.current.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} onClick={e => e.target === ref.current && onClose()} className="w-[min(680px,calc(100%-1.5rem))] max-h-[92dvh] rounded-[28px] p-0 bg-white text-ink" aria-label="Подарок за 30 секунд">
      <div className="p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2"><Mascot className="w-11 h-11" /><h2 className="font-display font-bold text-2xl leading-tight">Подарок за 30 секунд</h2></div>
          <button type="button" className="btn-plain w-11 h-11 shrink-0" onClick={onClose} aria-label="Закрыть"><Icon name="close" /></button>
        </div>
        <Quiz products={products} />
      </div>
    </dialog>
  );
}
