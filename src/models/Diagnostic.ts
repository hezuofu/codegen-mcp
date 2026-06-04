export class Diagnostic {
  uri: string;
  severity: DiagnosticSeverity;
  message: string;
  code?: string;
  range: DiagnosticRange;
  source?: string;
  suggestion?: string;
  fixable?: boolean;

  constructor(data: {
    uri: string;
    severity: DiagnosticSeverity;
    message: string;
    code?: string;
    range: DiagnosticRange;
    source?: string;
    suggestion?: string;
    fixable?: boolean;
  }) {
    this.uri = data.uri;
    this.severity = data.severity;
    this.message = data.message;
    this.code = data.code;
    this.range = data.range;
    this.source = data.source;
    this.suggestion = data.suggestion;
    this.fixable = data.fixable;
  }

  get severityText(): string {
    switch (this.severity) {
      case DiagnosticSeverity.Error:
        return 'Error';
      case DiagnosticSeverity.Warning:
        return 'Warning';
      case DiagnosticSeverity.Information:
        return 'Info';
      case DiagnosticSeverity.Hint:
        return 'Hint';
      default:
        return 'Unknown';
    }
  }

  toJSON(): Record<string, unknown> {
    return {
      uri: this.uri,
      severity: this.severity,
      message: this.message,
      code: this.code,
      range: this.range,
      source: this.source,
      suggestion: this.suggestion,
      fixable: this.fixable
    };
  }

  static fromJSON(json: Record<string, unknown>): Diagnostic {
    return new Diagnostic({
      uri: String(json.uri),
      severity: Number(json.severity) as DiagnosticSeverity,
      message: String(json.message),
      code: json.code ? String(json.code) : undefined,
      range: DiagnosticRange.fromJSON(json.range as Record<string, unknown>),
      source: json.source ? String(json.source) : undefined,
      suggestion: json.suggestion ? String(json.suggestion) : undefined,
      fixable: json.fixable as boolean || undefined
    });
  }
}

export enum DiagnosticSeverity {
  Error = 1,
  Warning = 2,
  Information = 3,
  Hint = 4
}

export class DiagnosticRange {
  start: DiagnosticPosition;
  end: DiagnosticPosition;

  constructor(start: DiagnosticPosition, end: DiagnosticPosition) {
    this.start = start;
    this.end = end;
  }

  get length(): number {
    if (this.start.line === this.end.line) {
      return this.end.character - this.start.character;
    }
    return -1;
  }

  toJSON(): Record<string, unknown> {
    return {
      start: this.start,
      end: this.end
    };
  }

  static fromJSON(json: Record<string, unknown>): DiagnosticRange {
    return new DiagnosticRange(
      DiagnosticPosition.fromJSON(json.start as Record<string, unknown>),
      DiagnosticPosition.fromJSON(json.end as Record<string, unknown>)
    );
  }

  static create(startLine: number, startChar: number, endLine: number, endChar: number): DiagnosticRange {
    return new DiagnosticRange(
      new DiagnosticPosition(startLine, startChar),
      new DiagnosticPosition(endLine, endChar)
    );
  }
}

export class DiagnosticPosition {
  line: number;
  character: number;

  constructor(line: number, character: number) {
    this.line = line;
    this.character = character;
  }

  toJSON(): Record<string, unknown> {
    return {
      line: this.line,
      character: this.character
    };
  }

  static fromJSON(json: Record<string, unknown>): DiagnosticPosition {
    return new DiagnosticPosition(
      Number(json.line),
      Number(json.character)
    );
  }
}

export class DiagnosticReport {
  diagnostics: Diagnostic[];
  uri: string;
  timestamp: Date;

  constructor(uri: string, diagnostics: Diagnostic[]) {
    this.uri = uri;
    this.diagnostics = diagnostics;
    this.timestamp = new Date();
  }

  get errors(): Diagnostic[] {
    return this.diagnostics.filter(d => d.severity === DiagnosticSeverity.Error);
  }

  get warnings(): Diagnostic[] {
    return this.diagnostics.filter(d => d.severity === DiagnosticSeverity.Warning);
  }

  get infos(): Diagnostic[] {
    return this.diagnostics.filter(d => d.severity === DiagnosticSeverity.Information);
  }

  get hints(): Diagnostic[] {
    return this.diagnostics.filter(d => d.severity === DiagnosticSeverity.Hint);
  }

  get summary(): DiagnosticSummary {
    return {
      total: this.diagnostics.length,
      errors: this.errors.length,
      warnings: this.warnings.length,
      infos: this.infos.length,
      hints: this.hints.length
    };
  }

  toJSON(): Record<string, unknown> {
    return {
      uri: this.uri,
      diagnostics: this.diagnostics.map(d => d.toJSON()),
      timestamp: this.timestamp.toISOString(),
      summary: this.summary
    };
  }
}

export interface DiagnosticSummary {
  total: number;
  errors: number;
  warnings: number;
  infos: number;
  hints: number;
}
