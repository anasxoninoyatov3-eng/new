import { useEffect, useRef } from 'react';
import { ArrowRight, Check, Clock, Gift, Instagram as InstagramFallback, MapPin, Phone, Send, ShieldCheck, ShoppingBag, Wallet, X } from './icons.js';
import { ART } from '../art.js';

const ICONS = { arrow: ArrowRight, check: Check, clock: Clock, gift: Gift, insta: InstagramFallback, pin: MapPin, phone: Phone, send: Send, shield: ShieldCheck, bag: ShoppingBag, wallet: Wallet, close: X };

export const Icon = ({ name, className = '' }) => { const C = ICONS[name]; return <C className={`ico ${className}`} aria-hidden="true" />; };
/* Мандаринка из логотипа магазина: public/mascot.png. */
export const Mascot = ({ className }) => <img className={`object-contain ${className || ''}`} src="/mascot.png" alt="" aria-hidden="true" />;
export const Out = ({ href, className, children }) => <a className={className} href={href} target="_blank" rel="noopener">{children}</a>;

export function ToyImage({ product }) {
  if (product.photo) return <img src={product.photo} alt={product.name} className="w-full h-full object-contain rounded-2xl" loading="lazy" />;
  if (ART[product.art]) return <div className="w-full h-full" dangerouslySetInnerHTML={{ __html: ART[product.art] }} />;
  return <div className="w-full h-full flex items-center justify-center"><Mascot className="w-24 h-24 max-h-full opacity-90" /></div>;
}

export function Modal({ open, onClose, title, children, side = false }) {
  const ref = useRef(null);
  useEffect(() => {
    if (open && !ref.current.open) ref.current.showModal();
    if (!open && ref.current.open) ref.current.close();
  }, [open]);
  const shape = side
    ? 'ml-auto mr-0 my-0 h-[100dvh] max-h-[100dvh] w-[min(460px,100%)] rounded-l-[28px]'
    : 'w-[min(680px,calc(100%-1.5rem))] max-h-[92dvh] rounded-[28px]';
  return (
    <dialog ref={ref} onClose={onClose} onClick={e => e.target === ref.current && onClose()} className={`sheet ${shape} p-0 bg-white text-ink`} aria-label={title}>
      {open && (
        <div className="p-4 sm:p-7 max-md:pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          <div className="md:hidden mx-auto -mt-1 mb-3 h-1.5 w-11 rounded-full bg-line" aria-hidden="true" />
          <div className="flex items-center justify-between gap-3 mb-5">
            <h2 className="font-display font-extrabold text-2xl leading-tight">{title}</h2>
            <button type="button" className="btn-plain w-11 h-11 shrink-0" onClick={onClose} aria-label="Закрыть"><Icon name="close" /></button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
