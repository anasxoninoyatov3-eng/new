import { prepareCatalog, readCatalog, saveProduct } from '../server/catalog.js';
import { requireAdmin, route, session } from '../server/http.js';
import { HttpError, db } from '../server/store.js';
import { cardOf } from '../src/card.js';
import { STATUSES, branchHas, buildOrder, stockChange } from '../src/orders.js';
import { BRANCHES, available, normalize, stockTotal } from '../src/products.js';

const text = (value, max) => String(value ?? '').trim().slice(0, max);
const readOrders = async () => (await db('HVALS', 'orders')).map(JSON.parse).sort((a, b) => b.createdAt - a.createdAt);

async function limit(req) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();
  const key = `limit:${ip}`;
  const count = await db('INCR', key);
  if (count === 1) await db('EXPIRE', key, 600);
  if (count > 15) throw new HttpError(429, 'limit');
}

export default route({
  async GET(req) {
    const user = await session(req);
    if (!user) throw new HttpError(401, 'login');
    if (req.query?.mine) return { orders: (await readOrders()).filter(o => o.owner === user.id) };
    if (!user.admin) throw new HttpError(403, 'forbidden');
    return { orders: await readOrders() };
  },

  /* Цены и наличие берутся из базы, а не из браузера покупателя. */
  async POST(req) {
    const body = req.body || {};
    const requestId = text(body.requestId, 60);
    // Повтор той же отправки (плохая связь) не создаёт второй заказ.
    if (requestId) {
      const saved = await db('GET', `request:${requestId}`);
      if (saved) return { order: JSON.parse(saved) };
    }
    await limit(req);
    const phone = text(body.customer?.phone, 30);
    const method = body.method === 'pickup' ? 'pickup' : 'delivery';
    const address = method === 'delivery' ? text(body.address, 300) : '';
    if (!/^998\d{9}$/.test(phone.replace(/\D/g, ''))) throw new HttpError(400, 'phone');
    if (method === 'delivery' && !address) throw new HttpError(400, 'address');
    if (!Array.isArray(body.items) || !body.items.length || body.items.length > 50) throw new HttpError(400, 'items');

    const products = (await readCatalog()).map(normalize);
    const lines = body.items.map(item => {
      const product = products.find(p => p.id === item.id);
      const qty = Math.floor(Number(item.qty));
      if (!product || !available(product) || !(qty >= 1) || qty > stockTotal(product)) throw new HttpError(409, 'stock');
      return { product, qty };
    });
    if (new Set(lines.map(l => l.product.id)).size !== lines.length) throw new HttpError(400, 'items');
    const branch = method === 'pickup' ? text(body.branch, 1) : '';
    if (method === 'pickup' && !(Object.hasOwn(BRANCHES, branch) && branchHas(branch, lines))) throw new HttpError(409, 'stock');

    const user = await session(req);
    const order = {
      ...buildOrder({
        lines, method, branch, address, channel: body.channel === 'quick' ? 'quick' : 'cart',
        customer: { name: text(body.customer?.name, 80), phone, card: user ? cardOf(user.id) : '' }
      }),
      owner: user?.id || ''
    };
    await db('HSET', 'orders', order.id, JSON.stringify(order));
    if (requestId) await db('SET', `request:${requestId}`, JSON.stringify(order), 'EX', 3600);
    return { order };
  },

  async PATCH(req) {
    await requireAdmin(req);
    const { id, status } = req.body || {};
    if (!Object.hasOwn(STATUSES, status)) throw new HttpError(400, 'status');
    const saved = await db('HGET', 'orders', String(id));
    if (!saved) throw new HttpError(404, 'missing');
    const order = JSON.parse(saved);
    await prepareCatalog();
    const { taken, changed } = stockChange(order, status, (await readCatalog()).map(normalize));
    for (const product of changed) await saveProduct(product);
    await db('HSET', 'orders', order.id, JSON.stringify({ ...order, status, taken }));
    return {};
  }
});
