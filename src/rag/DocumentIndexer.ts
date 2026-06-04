import { logger } from '../utils/Logger';
import { FileUtils } from '../utils/FileUtils';
import { Document } from '../models/Document';
import { embeddingService } from './EmbeddingService';

export interface IndexEntry {
  docId: string;
  title: string;
  category: string;
  embedding: number[];
  chunkIndex: number;
  totalChunks: number;
}

export class DocumentIndexer {
  private index: IndexEntry[] = [];
  private chunkSize = 500;

  async indexDocuments(documents: Document[]): Promise<void> {
    this.index = [];

    for (const doc of documents) {
      await this.indexDocument(doc);
    }

    logger.info(`Indexed ${this.index.length} chunks from ${documents.length} documents`);
  }

  private async indexDocument(doc: Document): Promise<void> {
    const chunks = this.splitIntoChunks(doc.content);
    
    for (let i = 0; i < chunks.length; i++) {
      const embedding = await embeddingService.generateEmbedding(chunks[i]);
      
      this.index.push({
        docId: doc.id,
        title: doc.title,
        category: doc.category,
        embedding: embedding.embedding,
        chunkIndex: i,
        totalChunks: chunks.length
      });
    }
  }

  private splitIntoChunks(text: string): string[] {
    const chunks: string[] = [];
    let currentChunk = '';
    
    const sentences = text.split(/(?<=[.!?])\s+/);
    
    for (const sentence of sentences) {
      if (currentChunk.length + sentence.length > this.chunkSize && currentChunk) {
        chunks.push(currentChunk.trim());
        currentChunk = '';
      }
      currentChunk += sentence + ' ';
    }
    
    if (currentChunk.trim()) {
      chunks.push(currentChunk.trim());
    }
    
    return chunks;
  }

  async search(query: string, limit: number = 10): Promise<IndexEntry[]> {
    const queryEmbedding = await embeddingService.generateEmbedding(query);
    
    const results = this.index.map(entry => ({
      ...entry,
      similarity: embeddingService.cosineSimilarity(queryEmbedding.embedding, entry.embedding)
    }));
    
    results.sort((a, b) => (b as any).similarity - (a as any).similarity);
    
    return results.slice(0, limit);
  }

  getIndex(): IndexEntry[] {
    return [...this.index];
  }

  clearIndex(): void {
    this.index = [];
  }

  async saveIndex(filePath: string): Promise<void> {
    FileUtils.writeJsonFile(filePath, this.index);
  }

  async loadIndex(filePath: string): Promise<void> {
    if (FileUtils.fileExists(filePath)) {
      this.index = FileUtils.readJsonFile<IndexEntry[]>(filePath);
      logger.info(`Loaded ${this.index.length} index entries`);
    }
  }
}

export const documentIndexer = new DocumentIndexer();
