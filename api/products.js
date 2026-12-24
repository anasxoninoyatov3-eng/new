import { prepareCatalog, readCatalog, saveProduct } from '../server/catalog.js';
import { requireAdmin, route } from '../server/http.js';
import { HttpError, db } from '../server/store.js';

export default route({
  async GET() { return { products: await readCatalog() }; },
  async PUT(req) {
    await requireAdmin(req);
    const p = req.body?.product;
    if (!p || typeof p.name !== 'string' || !p.name.trim() || !(p.price > 0)) throw new HttpError(400, 'invalid');
    if (JSON.stringify(p).length > 950000) throw new HttpError(413, 'large');
    await prepareCatalog();
    await saveProduct({ ...p, id: p.id || crypto.randomUUID() });
    return {};
  },
  async DELETE(req) {
    await requireAdmin(req);
    await prepareCatalog();
    await db('HDEL', 'products', String(req.body?.id));
    return {};
  }
});
