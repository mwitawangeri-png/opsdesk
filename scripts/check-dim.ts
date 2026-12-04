import path from 'node:path';
import dotenv from 'dotenv';
import { google } from '@ai-sdk/google';
import { embed } from 'ai';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

async function main() {
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    console.error('GOOGLE_GENERATIVE_AI_API_KEY was not found in .env.local');
    process.exit(1);
  }

  const { embedding } = await embed({
    model: google.embeddingModel('gemini-embedding-001'),
    value: 'dimension check',
    providerOptions: {
      google: {
        outputDimensionality: 1536,
      }},
  });

  console.log('Embedding dimension:', embedding.length);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});