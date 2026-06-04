import { Document } from '../models/Document';
import { FileUtils } from '../utils/FileUtils';
import { logger } from '../utils/Logger';
import { configManager } from '../utils/Config';
import { docCategories, DocCategory } from '../constants/docCategories';
import { StringUtils } from '../utils/StringUtils';

export class DocumentRetriever {
  private documents: Map<string, Document> = new Map();
  private loaded: boolean = false;

  async initialize(): Promise<void> {
    if (this.loaded) return;
    
    try {
      const docsPath = configManager.getDocsPath();
      await this.loadDocuments(docsPath);
      this.loaded = true;
      logger.info(`Loaded ${this.documents.size} documents`);
    } catch (error) {
      logger.error(`Failed to initialize document retriever: ${(error as Error).message}`);
      throw error;
    }
  }

  private async loadDocuments(basePath: string): Promise<void> {
    this.documents.clear();

    for (const category of Object.values(DocCategory)) {
      const categoryPath = `${basePath}/${category}`;
      if (!FileUtils.directoryExists(categoryPath)) {
        continue;
      }

      const files = FileUtils.listFiles(categoryPath);
      for (const file of files) {
        const doc = await this.loadDocument(file, category);
        if (doc) {
          this.documents.set(doc.id, doc);
        }
      }
    }
  }

  private async loadDocument(filePath: string, category: string): Promise<Document | null> {
    try {
      const content = FileUtils.readFile(filePath);
      const fileName = filePath.split(/[\\/]/).pop() || '';
      const id = StringUtils.generateId(12);

      return new Document({
        id,
        title: fileName.replace(/\.[^/.]+$/, ''),
        content,
        category,
        filePath,
        metadata: {
          size: content.length,
          lastModified: FileUtils.getLastModified(filePath)
        }
      });
    } catch (error) {
      logger.warn(`Failed to load document: ${filePath}`, error);
      return null;
    }
  }

  async search(query: string, category?: string, limit: number = 10): Promise<Document[]> {
    await this.initialize();

    let results = Array.from(this.documents.values());

    if (category && docCategories[category as DocCategory]) {
      results = results.filter(doc => doc.category === category);
    }

    results = results.filter(doc => 
      StringUtils.containsIgnoreCase(doc.title, query) ||
      StringUtils.containsIgnoreCase(doc.content, query)
    );

    results.sort((a, b) => {
      const aScore = this.calculateScore(a, query);
      const bScore = this.calculateScore(b, query);
      return bScore - aScore;
    });

    return results.slice(0, limit);
  }

  private calculateScore(doc: Document, query: string): number {
    let score = 0;
    if (doc.title.toLowerCase().includes(query.toLowerCase())) {
      score += 10;
    }
    if (doc.content.toLowerCase().includes(query.toLowerCase())) {
      score += 5;
    }
    return score;
  }

  async getDocument(docId: string): Promise<Document | undefined> {
    await this.initialize();
    return this.documents.get(docId);
  }

  async listDocuments(category?: string): Promise<Document[]> {
    await this.initialize();
    
    let results = Array.from(this.documents.values());
    
    if (category && docCategories[category as DocCategory]) {
      results = results.filter(doc => doc.category === category);
    }
    
    return results;
  }

  async getCategories(): Promise<string[]> {
    await this.initialize();
    const categories = new Set<string>();
    for (const doc of this.documents.values()) {
      categories.add(doc.category);
    }
    return Array.from(categories);
  }
}
