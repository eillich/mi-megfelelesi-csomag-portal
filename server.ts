import http from 'http';
import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import {
  EMBEDDING_EXAMPLE_GROUPS,
  type EmbeddingGroupCode,
  SIMILARITY_THRESHOLD,
} from './src/config/embeddingExamples.ts';

dotenv.config();

const PORT = 3000;

interface CachedSentenceEmbedding {
  group: EmbeddingGroupCode;
  vector: number[];
}

let cachedExamples: CachedSentenceEmbedding[] | null = null;
let cachingPromise: Promise<CachedSentenceEmbedding[]> | null = null;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

async function ensureExampleEmbeddings(
  ai: GoogleGenAI
): Promise<CachedSentenceEmbedding[]> {
  if (cachedExamples) return cachedExamples;
  if (cachingPromise) return cachingPromise;

  cachingPromise = (async () => {
    const flatItems: { group: EmbeddingGroupCode; sentence: string }[] = [];
    for (const grp of EMBEDDING_EXAMPLE_GROUPS) {
      for (const sentence of grp.sentences) {
        flatItems.push({ group: grp.group, sentence });
      }
    }

    const response = await ai.models.embedContent({
      model: 'gemini-embedding-001',
      contents: flatItems.map((item) => item.sentence),
    });

    const embeddings = response.embeddings || [];
    if (embeddings.length !== flatItems.length) {
      throw new Error('EMBEDDING_COUNT_MISMATCH');
    }

    const result: CachedSentenceEmbedding[] = flatItems.map((item, idx) => ({
      group: item.group,
      vector: embeddings[idx]?.values || [],
    }));

    cachedExamples = result;
    return result;
  })();

  try {
    return await cachingPromise;
  } finally {
    cachingPromise = null;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/embeddings/suggest', async (req, res) => {
    try {
      const description =
        typeof req.body?.description === 'string'
          ? req.body.description.trim()
          : typeof req.body?.text === 'string'
          ? req.body.text.trim()
          : '';

      if (!description) {
        res.status(400).json({
          error: 'Kérjük, adja meg az ügyfél MI-használatának leírását.',
        });
        return;
      }

      if (description.length > 10000) {
        res.status(400).json({
          error: 'A leírás hossza legfeljebb 10 000 karakter lehet.',
        });
        return;
      }

      const ai = getGeminiClient();
      const [exampleVectors, descResult] = await Promise.all([
        ensureExampleEmbeddings(ai),
        ai.models.embedContent({
          model: 'gemini-embedding-001',
          contents: description,
        }),
      ]);

      const descVector = descResult.embeddings?.[0]?.values;
      if (!descVector || descVector.length === 0) {
        throw new Error('EMPTY_DESCRIPTION_EMBEDDING');
      }

      const maxByGroup = new Map<EmbeddingGroupCode, number>();
      for (const ex of exampleVectors) {
        const sim = cosineSimilarity(descVector, ex.vector);
        const prev = maxByGroup.get(ex.group) ?? -1;
        if (sim > prev) {
          maxByGroup.set(ex.group, sim);
        }
      }

      const allGroupScores = Array.from(maxByGroup.entries())
        .map(([csoport, ertek]) => ({
          csoport,
          ertek: Number(ertek.toFixed(4)),
        }))
        .sort((a, b) => b.ertek - a.ertek);

      const highest = allGroupScores[0];
      let javaslatok: { csoport: string; ertek: number }[] = [];

      if (highest && highest.csoport === 'B') {
        javaslatok = [{ csoport: 'B', ertek: highest.ertek }];
      } else {
        const aboveThreshold = allGroupScores
          .filter(
            (g) => g.csoport !== 'B' && g.ertek >= SIMILARITY_THRESHOLD
          )
          .slice(0, 2);
        javaslatok =
          aboveThreshold.length > 0
            ? aboveThreshold
            : highest
            ? [{ csoport: highest.csoport, ertek: highest.ertek }]
            : [];
      }

      res.json({
        javaslatok,
        allGroupScores,
        threshold: SIMILARITY_THRESHOLD,
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      console.error('Embedding API error:', msg);

      if (msg === 'GEMINI_API_KEY_MISSING') {
        res.status(500).json({
          error:
            'A szerveroldali GEMINI_API_KEY nincs beállítva a Settings > Secrets panelben.',
        });
        return;
      }

      res.status(502).json({
        error: `A szöveghasonlósági számítás sikertelen volt: ${msg}`,
      });
    }
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
