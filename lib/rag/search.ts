import { google } from '@ai-sdk/google';
import { embed, embedMany } from 'ai';
import { getPgPool } from '@/lib/db/pool';
import { COMPANY_SOPS, type SopDocument } from './sops';

export interface SopSearchResult {
  doc: SopDocument;
  score: number;
}

const EMBEDDING_MODEL = google.embeddingModel('gemini-embedding-001');

function toVectorSql(values: number[]): string {
  return `[${values.map((n) => Number(n)).join(',')}]`;
}

export async function seedSopsToPostgres(): Promise<void> {
  const pool = getPgPool();
  const { embeddings } = await embedMany({
    model: EMBEDDING_MODEL,
    values: COMPANY_SOPS.map((doc) => `${doc.title}\n${doc.content}`),
    providerOptions: {
      google: {
        outputDimensionality: 1536,
      }},
  });

  for (let i = 0; i < COMPANY_SOPS.length; i++) {
    const doc = COMPANY_SOPS[i];
    const vectorLiteral = toVectorSql(embeddings[i]);

    await pool.query(
      `
      INSERT INTO sops (id, title, category, content, embedding, updated_at)
      VALUES ($1, $2, $3, $4, $5::vector, NOW())
      ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        category = EXCLUDED.category,
        content = EXCLUDED.content,
        embedding = EXCLUDED.embedding,
        updated_at = NOW()
      `,
      [doc.id, doc.title, doc.category, doc.content, vectorLiteral]
    );
  }
}

export async function searchSops(query: string, topK = 2): Promise<SopSearchResult[]> {
  const pool = getPgPool();
  const { embedding: queryEmbedding } = await embed({
    model: EMBEDDING_MODEL,
    value: query,
    providerOptions: {
      google: {
        outputDimensionality: 1536,
      }},
  });

  const queryVector = toVectorSql(queryEmbedding);
  const { rows } = await pool.query<{
    id: string;
    title: string;
    category: SopDocument['category'];
    content: string;
    similarity: number;
  }>(
    `
    SELECT
      id,
      title,
      category,
      content,
      1 - (embedding <=> $1::vector) AS similarity
    FROM sops
    WHERE embedding IS NOT NULL
    ORDER BY embedding <=> $1::vector ASC
    LIMIT $2
    `,
    [queryVector, topK]
  );

  return rows.map((row) => ({
    doc: {
      id: row.id,
      title: row.title,
      category: row.category,
      content: row.content,
    },
    score: Number(row.similarity),
  }));
}