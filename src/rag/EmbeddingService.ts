import axios from 'axios';
import { logger } from '../utils/Logger';
import { configManager } from '../utils/Config';
import { EmbeddingResult } from '../models/types';

export class EmbeddingService {
  private apiKey: string;
  private apiBase: string;
  private model: string;

  constructor() {
    this.apiKey = configManager.getOpenAIKey();
    this.apiBase = configManager.getOpenAIBase();
    this.model = configManager.getConfig().embeddingModel;
  }

  async generateEmbedding(text: string): Promise<EmbeddingResult> {
    if (!this.apiKey) {
      return this.generateMockEmbedding(text);
    }

    try {
      const response = await axios.post(
        `${this.apiBase}/embeddings`,
        {
          input: text,
          model: this.model
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const data = response.data;
      return {
        embedding: data.data[0].embedding,
        model: data.model,
        usage: {
          promptTokens: data.usage.prompt_tokens,
          totalTokens: data.usage.total_tokens
        }
      };
    } catch (error) {
      logger.warn(`Failed to generate embedding via API: ${(error as Error).message}`);
      return this.generateMockEmbedding(text);
    }
  }

  private generateMockEmbedding(text: string): EmbeddingResult {
    const hash = this.stringHash(text);
    const embedding = Array.from({ length: 1536 }, (_, i) => 
      (Math.sin(hash + i * 0.1) + 1) / 2
    );

    return {
      embedding,
      model: this.model,
      usage: {
        promptTokens: Math.floor(text.length / 4),
        totalTokens: Math.floor(text.length / 4)
      }
    };
  }

  private stringHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  async generateEmbeddings(texts: string[]): Promise<EmbeddingResult[]> {
    return Promise.all(texts.map(text => this.generateEmbedding(text)));
  }

  cosineSimilarity(a: number[], b: number[]): number {
    const dotProduct = a.reduce((sum, val, i) => sum + val * b[i], 0);
    const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
    const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
    
    if (magnitudeA === 0 || magnitudeB === 0) {
      return 0;
    }
    
    return dotProduct / (magnitudeA * magnitudeB);
  }
}

export const embeddingService = new EmbeddingService();
