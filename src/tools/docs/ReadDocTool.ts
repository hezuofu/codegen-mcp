import { BaseTool, ToolMetadata, ToolResult } from '../base/BaseTool';
import { DocumentRetriever } from '../../core/DocumentRetriever';
import { ErrorCode, ArkCodeGenError } from '../../constants/errorCodes';

export class ReadDocTool extends BaseTool {
  private retriever: DocumentRetriever;

  constructor(retriever: DocumentRetriever) {
    super();
    this.retriever = retriever;
  }

  getMetadata(): ToolMetadata {
    return {
      name: 'read_doc',
      description: 'Read the content of a specific documentation document',
      parameters: [
        {
          name: 'docId',
          type: 'string',
          description: 'The ID of the document to read',
          required: true
        }
      ],
      returnType: 'Document',
      category: 'docs'
    };
  }

  async execute(parameters: Record<string, unknown>): Promise<ToolResult> {
    const validation = this.validateParameters(parameters);
    if (!validation.valid) {
      return this.error(`Invalid parameters: ${validation.errors.join(', ')}`);
    }

    const docId = String(parameters.docId);

    try {
      const document = await this.retriever.getDocument(docId);
      
      if (!document) {
        throw new ArkCodeGenError(ErrorCode.DOCUMENT_NOT_FOUND);
      }

      return this.success({
        id: document.id,
        title: document.title,
        content: document.content,
        category: document.category,
        url: document.url,
        filePath: document.filePath,
        metadata: document.metadata
      });
    } catch (error) {
      return this.error(`Failed to read document: ${(error as Error).message}`);
    }
  }
}
