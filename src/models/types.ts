export interface Position {
  line: number;
  character: number;
}

export interface Range {
  start: Position;
  end: Position;
}

export interface Location {
  uri: string;
  range: Range;
}

export interface ToolCall {
  tool_name: string;
  parameters: Record<string, unknown>;
}

export interface AgentInfo {
  name: string;
  version: string;
  description: string;
}

export interface DocumentReference {
  id: string;
  title: string;
  category: string;
  url?: string;
  snippet?: string;
  score?: number;
}

export interface CodeGenerationRequest {
  prompt: string;
  language?: string;
  framework?: string;
  context?: unknown;
  constraints?: GenerationConstraints;
}

export interface CodeGenerationResponse {
  code: string;
  language: string;
  framework: string;
  confidence: number;
  explanation?: string;
  references?: DocumentReference[];
}

export interface GenerationConstraints {
  maxLines?: number;
  requireComments?: boolean;
  followStyleGuide?: boolean;
  useLatestAPIs?: boolean;
}

export interface QualityIssue {
  id: string;
  severity: 'error' | 'warning' | 'info';
  message: string;
  location: Location;
  code?: string;
  suggestion?: string;
  fixable?: boolean;
}

export interface QualityReport {
  issues: QualityIssue[];
  summary: {
    total: number;
    errors: number;
    warnings: number;
    infos: number;
  };
}

export interface DiagnosticResult {
  uri: string;
  diagnostics: QualityIssue[];
}

export interface SearchResult {
  documents: DocumentReference[];
  total: number;
  query: string;
}

export interface RefactorPlan {
  steps: RefactorStep[];
  estimatedImpact: number;
  affectedFiles: string[];
}

export interface RefactorStep {
  id: string;
  description: string;
  type: 'rename' | 'extract' | 'inline' | 'move' | 'replace';
  location: Location;
  changes: ChangeDescription[];
}

export interface ChangeDescription {
  operation: 'add' | 'remove' | 'modify' | 'replace';
  content?: string;
  range?: Range;
}

export interface APIInfo {
  name: string;
  version: string;
  deprecated?: boolean;
  deprecatedSince?: string;
  replacement?: string;
  description?: string;
}

export interface CallGraphNode {
  id: string;
  name: string;
  type: 'function' | 'method' | 'class' | 'interface';
  location: Location;
  calls: string[];
  calledBy: string[];
}

export interface ImpactAnalysisResult {
  affectedNodes: string[];
  affectedFiles: string[];
  severity: 'low' | 'medium' | 'high' | 'critical';
  recommendations: string[];
}

export interface AskRequest {
  question: string;
  context?: string;
  includeReferences?: boolean;
}

export interface AskResponse {
  answer: string;
  confidence: number;
  references?: DocumentReference[];
  thinking?: string;
}

export interface BatchAskRequest {
  questions: string[];
  context?: string;
}

export interface BatchAskResponse {
  answers: AskResponse[];
}

export interface EmbeddingResult {
  embedding: number[];
  model: string;
  usage: {
    promptTokens: number;
    totalTokens: number;
  };
}
