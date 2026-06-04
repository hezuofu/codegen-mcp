import { BaseTool, ToolMetadata, ToolResult } from '../base/BaseTool';
import { DocumentRetriever } from '../../core/DocumentRetriever';
import { Document } from '../../models/Document';

export class SearchDocsTool extends BaseTool {
  private retriever: DocumentRetriever;

  constructor(retriever: DocumentRetriever) {
    super();
    this.retriever = retriever;
  }

  getMetadata(): ToolMetadata {
    return {
      name: 'search_docs',
      description: 'Search for documentation related to ArkTS, ArkUI, and HarmonyOS development',
      parameters: [
        {
          name: 'query',
          type: 'string',
          description: 'The search query string',
          required: true
        },
        {
          name: 'category',
          type: 'string',
          description: 'Optional category filter (arkts, arkui, state-mgmt, api, etc.)',
          required: false
        },
        {
          name: 'limit',
          type: 'number',
          description: 'Maximum number of results to return',
          required: false,
          default: 10
        }
      ],
      returnType: 'SearchResult',
      category: 'docs'
    };
  }

  async execute(parameters: Record<string, unknown>): Promise<ToolResult> {
    const validation = this.validateParameters(parameters);
    if (!validation.valid) {
      return this.error(`Invalid parameters: ${validation.errors.join(', ')}`);
    }

    const query = String(parameters.query);
    const category = parameters.category ? String(parameters.category) : undefined;
    const limit = parameters.limit ? Number(parameters.limit) : 10;

    try {
      const results = await this.retriever.search(query, category, limit);
      
      const references = results.map((doc: Document) => doc.toReference());
      
      return this.success({
        documents: references,
        total: references.length,
        query
      });
    } catch (error) {
      return this.error(`Search failed: ${(error as Error).message}`);
    }
  }
}
