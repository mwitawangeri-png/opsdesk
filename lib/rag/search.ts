import { google } from '@ai-sdk/google';
import { cosineSimilarity, embed, embedMany } from 'ai';
import { COMPANY_SOPS, type SopDocument } from './sops';

export interface SopSearchResult {
  doc: SopDocument;
  score: number;
}

interface EmbeddedSop {
  doc: SopDocument;
  embedding: number[];
}

let cachedIndex: EmbeddedSop[] | null = null;

async function getSopIndex(): Promise<EmbeddedSop[]> {
  if (cachedIndex) return cachedIndex;

  const embeddingModel = google.embeddingModel('gemini-embedding-001');
  const { embeddings } = await embedMany({
    model: embeddingModel,
    values: COMPANY_SOPS.map((doc) => `${doc.title}\n${doc.content}`),
  });

  cachedIndex = COMPANY_SOPS.map((doc, i) => ({
    doc,
    embedding: embeddings[i],
  }));

  return cachedIndex;
}

export async function searchSops(query: string, topK = 2): Promise<SopSearchResult[]> {
  const index = await getSopIndex();
  const { embedding: queryEmbedding } = await embed({
    model: google.embeddingModel('gemini-embedding-001'),
    value: query,
  });

  return index
    .map((item) => ({
      doc: item.doc,
      score: cosineSimilarity(queryEmbedding, item.embedding),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}