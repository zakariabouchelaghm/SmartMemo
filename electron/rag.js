
import { pipeline } from '@xenova/transformers';

let extractor = null;

export async function initRAG() {
    if (!extractor) {
        try {
            console.log("Initializing RAG model...");
            // Using all-MiniLM-L6-v2 for speed and quality balance
            extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
            console.log('RAG Model Initialized');
        } catch (e) {
            console.error('Failed to init RAG', e);
        }
    }
}

export async function getEmbedding(text) {
    if (!extractor) await initRAG();
    if (!extractor) return null;

    // Clean text a bit
    const cleanInput = text.replace(/\n/g, ' ').trim();
    if (!cleanInput) return null;

    try {
        const output = await extractor(cleanInput, { pooling: 'mean', normalize: true });
        return Array.from(output.data);
    } catch (e) {
        console.error('Embedding generation failed', e);
        return null;
    }
}

export function cosineSimilarity(a, b) {
    if (!a || !b || a.length !== b.length) return 0;
    let dot = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < a.length; i++) {
        dot += a[i] * b[i];
        normA += a[i] * a[i];
        normB += b[i] * b[i];
    }
    const mag = Math.sqrt(normA) * Math.sqrt(normB);
    return mag === 0 ? 0 : dot / mag;
}
