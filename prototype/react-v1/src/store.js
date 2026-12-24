/* Товары: Firestore, а пока нет настроек — демо-режим в localStorage этого браузера. */
import { useEffect, useState } from 'react';
// Lite SDK заметно легче полного — это важно для посетителей с мобильного интернета.
import { collection, deleteDoc, doc, getDocs, getFirestore, setDoc, writeBatch } from 'firebase/firestore/lite';
import { app, configured } from './firebase.js';
import { SEED } from './seed.js';

const db = configured ? getFirestore(app) : null;
const KEY = 'kinderin-demo-products';
const EVENT = 'kinderin-products';
const newest = list => [...list].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

function readDemo() {
  try { return JSON.parse(localStorage.getItem(KEY)) || SEED; } catch { return SEED; }
}
function writeDemo(list) {
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(next, fail) {
  const push = configured
    ? () => getDocs(collection(db, 'products')).then(snap => next(newest(snap.docs.map(d => ({ ...d.data(), id: d.id })))), fail)
    : () => next(newest(readDemo()));
  push();
  window.addEventListener(EVENT, push);
  window.addEventListener('storage', push);
  return () => { window.removeEventListener(EVENT, push); window.removeEventListener('storage', push); };
}

const changed = () => window.dispatchEvent(new Event(EVENT));

export function useProducts() {
  const [state, setState] = useState({ products: [], loading: true, error: null });
  useEffect(() => subscribe(
    products => setState({ products, loading: false, error: null }),
    error => setState({ products: [], loading: false, error })
  ), []);
  return state;
}

export async function saveProduct({ id, ...data }) {
  const key = id || crypto.randomUUID();
  if (configured) return setDoc(doc(db, 'products', key), data).then(changed);
  writeDemo([...readDemo().filter(p => p.id !== key), { ...data, id: key }]);
}

export async function removeProduct(id) {
  if (configured) return deleteDoc(doc(db, 'products', id)).then(changed);
  writeDemo(readDemo().filter(p => p.id !== id));
}

export async function importSeed() {
  if (!configured) return writeDemo(SEED);
  const batch = writeBatch(db);
  SEED.forEach(({ id, ...data }) => batch.set(doc(db, 'products', id), data));
  return batch.commit().then(changed);
}
