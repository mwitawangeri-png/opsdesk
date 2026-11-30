import { tool } from 'ai';
import { z } from 'zod';
import { searchSops } from '@/lib/rag/search';

export const searchSopsTool = tool({
  description:
    'Search internal company SOPs and policies for refund rules, SLA response windows, and customer escalation procedures.',
  inputSchema: z.object({
    query: z.string().min(2).describe('Search query describing the policy or SOP topic'),
    topK: z.number().int().min(1).max(5).optional().default(2),
  }),
  execute: async ({ query, topK }) => {
    const matches = await searchSops(query, topK);

    return {
      results: matches.map(({ doc, score }) => ({
        id: doc.id,
        title: doc.title,
        category: doc.category,
        score: Number(score.toFixed(3)),
        content: doc.content,
      })),
    };
  },
});