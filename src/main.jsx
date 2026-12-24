import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Sprite from './components/Sprite.jsx';
import Site from './Site.jsx';
import Home from './pages/Home.jsx';
import Account from './pages/Account.jsx';
import Product from './pages/Product.jsx';
import { LangProvider } from './i18n.jsx';
import { CartProvider } from './state/cart.jsx';
import { CustomerProvider } from './state/customer.jsx';
import './index.css';

const Admin = lazy(() => import('./admin/Admin.jsx'));

function App() {
  return (
    <>
      <Sprite />
      <Routes>
        <Route element={<Site />}>
          <Route index element={<Home />} />
          <Route path="account" element={<Account />} />
          <Route path="product/:id" element={<Product />} />
        </Route>
        <Route path="admin" element={<Suspense fallback={<p className="p-8">Загрузка…</p>}><Admin /></Suspense>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode><BrowserRouter><LangProvider><CustomerProvider><CartProvider><App /></CartProvider></CustomerProvider></LangProvider></BrowserRouter></StrictMode>
);
