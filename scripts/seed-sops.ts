import dotenv from 'dotenv';
import { seedSopsToPostgres } from '../lib/rag/search';

dotenv.config({ path: '.env.local' });

async function run() {
  console.log('Seeding SOPs into Postgres...');
  await seedSopsToPostgres();
  console.log('Done! SOPs seeded successfully.');
  process.exit(0);
}

run().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});