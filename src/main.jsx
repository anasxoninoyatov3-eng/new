import { StrictMode, Suspense, lazy, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Sprite from './components/Sprite.jsx';
import Site from './Site.jsx';
import { LangProvider } from './i18n.jsx';
import { CartProvider } from './state/cart.jsx';
import { CustomerProvider } from './state/customer.jsx';
import './index.css';

const Admin = lazy(() => import('./admin/Admin.jsx'));
const isAdmin = () => location.hash.startsWith('#/admin') || /^\/admin\/?$/.test(location.pathname);

function App() {
  const [admin, setAdmin] = useState(isAdmin);
  useEffect(() => {
    const change = () => { setAdmin(isAdmin()); if (location.hash.startsWith('#/admin')) window.scrollTo(0, 0); };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  return (
    <>
      <Sprite />
      {admin ? <Suspense fallback={<p className="p-8">Загрузка…</p>}><Admin /></Suspense> : <Site />}
    </>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode><LangProvider><CustomerProvider><CartProvider><App /></CartProvider></CustomerProvider></LangProvider></StrictMode>
);
