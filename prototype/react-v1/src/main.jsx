import { StrictMode, Suspense, lazy, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Sprite from './components/Sprite.jsx';
import Site from './Site.jsx';
import './index.css';

const Admin = lazy(() => import('./admin/Admin.jsx'));

function App() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const change = () => setHash(location.hash);
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  return (
    <>
      <Sprite />
      {hash.startsWith('#/admin') ? <Suspense fallback={<p className="p-8">Загрузка…</p>}><Admin /></Suspense> : <Site />}
    </>
  );
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
