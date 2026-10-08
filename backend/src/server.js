const app = require('./app');
const { connectDb } = require('./config/db');
const { port } = require('./config/env');
const { ConnectRedis } = require('./config/redis');

async function main() {
  await connectDb();
  await ConnectRedis();
  app.listen(port, () => console.log(`[server] listening on http://localhost:${port}`));
}



main().catch((err) => {
  console.error('[server] failed to start:', err);
  process.exit(1);
});
