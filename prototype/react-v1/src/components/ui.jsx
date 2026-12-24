import { ART } from '../art.js';

export const Icon = ({ name, className = '' }) => <svg className={`ico ${className}`}><use href={`#i-${name}`} /></svg>;
export const Mascot = ({ className }) => <svg className={className} aria-hidden="true"><use href="#mandarin" /></svg>;
export const Out = ({ href, className, children }) => <a className={className} href={href} target="_blank" rel="noopener">{children}</a>;

export function ToyImage({ product }) {
  if (product.photo) return <img src={product.photo} alt={product.name} className="w-full h-full object-contain rounded-2xl" loading="lazy" />;
  if (ART[product.art]) return <div className="w-full h-full" dangerouslySetInnerHTML={{ __html: ART[product.art] }} />;
  return <div className="w-full h-full flex items-center justify-center"><Mascot className="w-24 h-24 opacity-90" /></div>;
}
