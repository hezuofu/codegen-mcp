export enum ErrorCode {
  SUCCESS = '00000',
  INTERNAL_ERROR = '10001',
  VALIDATION_ERROR = '10002',
  NOT_FOUND = '10003',
  UNAUTHORIZED = '10004',
  RATE_LIMITED = '10005',
  
  DOCUMENT_NOT_FOUND = '20001',
  DOCUMENT_READ_ERROR = '20002',
  DOCUMENT_PARSE_ERROR = '20003',
  
  CODE_GENERATION_FAILED = '30001',
  CODE_VALIDATION_FAILED = '30002',
  CODE_COMPILATION_ERROR = '30003',
  
  QUALITY_CHECK_FAILED = '40001',
  LINT_ERROR = '40002',
  
  SEARCH_ERROR = '50001',
  EMBEDDING_ERROR = '50002',
  
  API_DEPRECATED = '60001',
  API_NOT_FOUND = '60002'
}

export interface ErrorInfo {
  code: ErrorCode;
  message: string;
  description?: string;
  suggestion?: string;
}

export const errorMessages: Record<ErrorCode, ErrorInfo> = {
  [ErrorCode.SUCCESS]: {
    code: ErrorCode.SUCCESS,
    message: 'Success',
    description: 'Operation completed successfully'
  },
  [ErrorCode.INTERNAL_ERROR]: {
    code: ErrorCode.INTERNAL_ERROR,
    message: 'Internal Server Error',
    description: 'An unexpected error occurred on the server',
    suggestion: 'Please try again later or contact support'
  },
  [ErrorCode.VALIDATION_ERROR]: {
    code: ErrorCode.VALIDATION_ERROR,
    message: 'Validation Error',
    description: 'Invalid input parameters',
    suggestion: 'Please check your input and try again'
  },
  [ErrorCode.NOT_FOUND]: {
    code: ErrorCode.NOT_FOUND,
    message: 'Not Found',
    description: 'The requested resource was not found',
    suggestion: 'Please verify the resource identifier'
  },
  [ErrorCode.UNAUTHORIZED]: {
    code: ErrorCode.UNAUTHORIZED,
    message: 'Unauthorized',
    description: 'Authentication failed',
    suggestion: 'Please check your API key or credentials'
  },
  [ErrorCode.RATE_LIMITED]: {
    code: ErrorCode.RATE_LIMITED,
    message: 'Rate Limited',
    description: 'Too many requests',
    suggestion: 'Please wait before making another request'
  },
  [ErrorCode.DOCUMENT_NOT_FOUND]: {
    code: ErrorCode.DOCUMENT_NOT_FOUND,
    message: 'Document Not Found',
    description: 'The specified document could not be found',
    suggestion: 'Please check the document ID or path'
  },
  [ErrorCode.DOCUMENT_READ_ERROR]: {
    code: ErrorCode.DOCUMENT_READ_ERROR,
    message: 'Document Read Error',
    description: 'Failed to read the document',
    suggestion: 'Please check file permissions and path'
  },
  [ErrorCode.DOCUMENT_PARSE_ERROR]: {
    code: ErrorCode.DOCUMENT_PARSE_ERROR,
    message: 'Document Parse Error',
    description: 'Failed to parse the document content',
    suggestion: 'Please check the document format'
  },
  [ErrorCode.CODE_GENERATION_FAILED]: {
    code: ErrorCode.CODE_GENERATION_FAILED,
    message: 'Code Generation Failed',
    description: 'Failed to generate code from the provided prompt',
    suggestion: 'Please check your prompt and try again'
  },
  [ErrorCode.CODE_VALIDATION_FAILED]: {
    code: ErrorCode.CODE_VALIDATION_FAILED,
    message: 'Code Validation Failed',
    description: 'Generated code does not meet validation criteria',
    suggestion: 'Please review the generated code and constraints'
  },
  [ErrorCode.CODE_COMPILATION_ERROR]: {
    code: ErrorCode.CODE_COMPILATION_ERROR,
    message: 'Code Compilation Error',
    description: 'Generated code contains compilation errors',
    suggestion: 'Please fix the compilation errors in the code'
  },
  [ErrorCode.QUALITY_CHECK_FAILED]: {
    code: ErrorCode.QUALITY_CHECK_FAILED,
    message: 'Quality Check Failed',
    description: 'Failed to perform quality analysis',
    suggestion: 'Please check the input code and try again'
  },
  [ErrorCode.LINT_ERROR]: {
    code: ErrorCode.LINT_ERROR,
    message: 'Lint Error',
    description: 'Code contains lint violations',
    suggestion: 'Please fix the lint issues in the code'
  },
  [ErrorCode.SEARCH_ERROR]: {
    code: ErrorCode.SEARCH_ERROR,
    message: 'Search Error',
    description: 'Failed to perform search operation',
    suggestion: 'Please check your query and try again'
  },
  [ErrorCode.EMBEDDING_ERROR]: {
    code: ErrorCode.EMBEDDING_ERROR,
    message: 'Embedding Error',
    description: 'Failed to generate embeddings',
    suggestion: 'Please check your API key and try again'
  },
  [ErrorCode.API_DEPRECATED]: {
    code: ErrorCode.API_DEPRECATED,
    message: 'API Deprecated',
    description: 'The API is deprecated',
    suggestion: 'Please use the recommended replacement API'
  },
  [ErrorCode.API_NOT_FOUND]: {
    code: ErrorCode.API_NOT_FOUND,
    message: 'API Not Found',
    description: 'The requested API was not found',
    suggestion: 'Please check the API name and try again'
  }
};

export class ArkCodeGenError extends Error {
  code: ErrorCode;
  description?: string;
  suggestion?: string;

  constructor(code: ErrorCode, message?: string) {
    const info = errorMessages[code];
    super(message || info.message);
    this.code = code;
    this.description = info.description;
    this.suggestion = info.suggestion;
    this.name = 'ArkCodeGenError';
  }

  toJSON(): Record<string, unknown> {
    return {
      code: this.code,
      message: this.message,
      description: this.description,
      suggestion: this.suggestion
    };
  }
}
