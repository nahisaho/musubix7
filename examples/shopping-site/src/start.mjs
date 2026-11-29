import { resolve } from 'node:path';
import { createShop } from './shop.mjs';
import { createServer } from './server.mjs';

const port = Number(process.env.SHOP_PORT ?? 4173);
if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('SHOP_PORT must be 0 to 65535');
const file = resolve(process.env.SHOP_DATA_FILE ?? 'data/store.json');
const server = createServer(createShop({ file }));
await new Promise((resolve, reject) => {
  server.once('error', reject);
  server.listen(port, '127.0.0.1', resolve);
});
console.log(`Shopping site: http://127.0.0.1:${server.address().port}`);
process.once('SIGTERM', () => server.close());
process.once('SIGINT', () => server.close());
