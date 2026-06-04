export class Document {
  id: string;
  title: string;
  content: string;
  category: string;
  url?: string;
  filePath?: string;
  metadata: Record<string, unknown>;
  embedding?: number[];
  createdAt: Date;
  updatedAt: Date;

  constructor(data: {
    id: string;
    title: string;
    content: string;
    category: string;
    url?: string;
    filePath?: string;
    metadata?: Record<string, unknown>;
    embedding?: number[];
    createdAt?: Date;
    updatedAt?: Date;
  }) {
    this.id = data.id;
    this.title = data.title;
    this.content = data.content;
    this.category = data.category;
    this.url = data.url;
    this.filePath = data.filePath;
    this.metadata = data.metadata || {};
    this.embedding = data.embedding;
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  get length(): number {
    return this.content.length;
  }

  get tokens(): number {
    return Math.ceil(this.content.length / 4);
  }

  toReference(): {
    id: string;
    title: string;
    category: string;
    url?: string;
    snippet?: string;
    score?: number;
  } {
    return {
      id: this.id,
      title: this.title,
      category: this.category,
      url: this.url,
      snippet: this.content.substring(0, 200) + (this.content.length > 200 ? '...' : '')
    };
  }

  static fromJSON(json: Record<string, unknown>): Document {
    return new Document({
      id: String(json.id),
      title: String(json.title),
      content: String(json.content),
      category: String(json.category),
      url: json.url ? String(json.url) : undefined,
      filePath: json.filePath ? String(json.filePath) : undefined,
      metadata: json.metadata as Record<string, unknown> || {},
      embedding: json.embedding as number[] || undefined,
      createdAt: json.createdAt ? new Date(String(json.createdAt)) : new Date(),
      updatedAt: json.updatedAt ? new Date(String(json.updatedAt)) : new Date()
    });
  }
}
