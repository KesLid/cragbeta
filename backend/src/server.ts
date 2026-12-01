import 'dotenv/config';
import { Pool } from 'pg';
import { createApp } from './app';
import { createPool } from './db/pool';
import { MemoryRepository } from './repositories/memory.repository';
import { PgRepository } from './repositories/pg.repository';
import { CragBetaRepository } from './repositories/repository.interface';

function startServer(): void {
  const host = process.env.HOST?.trim() || '127.0.0.1';
  const port = Number(process.env.PORT || 3001);
  const useMemory = process.env.USE_MEMORY_DB === 'true' || !process.env.DATABASE_URL;

  let pool: Pool | null = null;
  let repo: CragBetaRepository;

  if (useMemory) {
    repo = new MemoryRepository();
  } else {
    pool = createPool(process.env.DATABASE_URL);
    repo = new PgRepository(pool);
  }

  const app = createApp(repo);
  const server = app.listen(port, host, () => {
    console.log(`[cragbeta] API listening on http://${host}:${port} (storage=${repo.storageKind})`);
  });

  const shutdown = async () => {
    server.close(async () => {
      if (pool) {
        await pool.end();
      }
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer();
