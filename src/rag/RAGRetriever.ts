import { logger } from '../utils/Logger';
import { DocumentRetriever } from '../core/DocumentRetriever';
import { documentIndexer, IndexEntry } from './DocumentIndexer';
import { Document } from '../models/Document';

export class RAGRetriever {
  private documentRetriever: DocumentRetriever;

  constructor(documentRetriever: DocumentRetriever) {
    this.documentRetriever = documentRetriever;
  }

  async initialize(): Promise<void> {
    const documents = await this.documentRetriever.listDocuments();
    await documentIndexer.indexDocuments(documents);
  }

  async search(query: string, category?: string, limit: number = 10): Promise<Document[]> {
    const results = await documentIndexer.search(query, limit * 2);
    
    const docIds = new Set<string>();
    const filteredResults: IndexEntry[] = [];
    
    for (const result of results) {
      if (category && result.category !== category) {
        continue;
      }
      
      if (!docIds.has(result.docId)) {
        docIds.add(result.docId);
        filteredResults.push(result);
      }
      
      if (filteredResults.length >= limit) {
        break;
      }
    }

    const documents: Document[] = [];
    for (const entry of filteredResults) {
      const doc = await this.documentRetriever.getDocument(entry.docId);
      if (doc) {
        documents.push(doc);
      }
    }

    return documents;
  }

  async getDocumentWithChunks(docId: string): Promise<{ document: Document; chunks: string[] } | undefined> {
    const document = await this.documentRetriever.getDocument(docId);
    if (!document) {
      return undefined;
    }

    const chunks = document.content.match(/.{1,500}/g) || [document.content];
    
    return { document, chunks };
  }

  async getRelevantChunks(query: string, docId: string, limit: number = 3): Promise<string[]> {
    const result = await this.getDocumentWithChunks(docId);
    if (!result) {
      return [];
    }

    const { document, chunks } = result;
    const indexedChunks = chunks.map((chunk, index) => ({
      chunk,
      index,
      similarity: this.calculateSimilarity(query, chunk)
    }));

    indexedChunks.sort((a, b) => b.similarity - a.similarity);
    
    return indexedChunks.slice(0, limit).map(c => c.chunk);
  }

  private calculateSimilarity(query: string, text: string): number {
    const queryWords = query.toLowerCase().split(/\W+/).filter(w => w.length > 2);
    const textWords = text.toLowerCase().split(/\W+/).filter(w => w.length > 2);
    
    let matches = 0;
    for (const word of queryWords) {
      if (textWords.includes(word)) {
        matches++;
      }
    }
    
    return queryWords.length > 0 ? matches / queryWords.length : 0;
  }

  async updateDocument(docId: string): Promise<void> {
    const document = await this.documentRetriever.getDocument(docId);
    if (!document) {
      return;
    }

    documentIndexer.clearIndex();
    const documents = await this.documentRetriever.listDocuments();
    await documentIndexer.indexDocuments(documents);
  }
}
