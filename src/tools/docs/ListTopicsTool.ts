import { BaseTool, ToolMetadata, ToolResult } from '../base/BaseTool';
import { DocumentRetriever } from '../../core/DocumentRetriever';
import { docCategories, CategoryInfo } from '../../constants/docCategories';

export class ListTopicsTool extends BaseTool {
  private retriever: DocumentRetriever;

  constructor(retriever: DocumentRetriever) {
    super();
    this.retriever = retriever;
  }

  getMetadata(): ToolMetadata {
    return {
      name: 'list_topics',
      description: 'List available documentation topics and categories',
      parameters: [
        {
          name: 'category',
          type: 'string',
          description: 'Optional category filter',
          required: false
        }
      ],
      returnType: 'TopicList',
      category: 'docs'
    };
  }

  async execute(parameters: Record<string, unknown>): Promise<ToolResult> {
    const category = parameters.category ? String(parameters.category) : undefined;

    try {
      const categories = category 
        ? [docCategories[category as keyof typeof docCategories]].filter(Boolean)
        : Object.values(docCategories);

      const topics = await Promise.all(
        categories.map(async (cat: CategoryInfo) => {
          const docs = await this.retriever.listDocuments(cat.id);
          return {
            ...cat,
            documentCount: docs.length,
            documents: docs.map(doc => ({
              id: doc.id,
              title: doc.title
            }))
          };
        })
      );

      return this.success({
        categories: topics,
        totalCategories: topics.length,
        totalDocuments: topics.reduce((sum, cat) => sum + cat.documentCount, 0)
      });
    } catch (error) {
      return this.error(`Failed to list topics: ${(error as Error).message}`);
    }
  }
}
