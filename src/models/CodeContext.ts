export class CodeContext {
  files: CodeFile[];
  projectName: string;
  frameworkVersion?: string;
  targetPlatform?: string;
  customTypes?: string;

  constructor(data: {
    files: CodeFile[];
    projectName: string;
    frameworkVersion?: string;
    targetPlatform?: string;
    customTypes?: string;
  }) {
    this.files = data.files;
    this.projectName = data.projectName;
    this.frameworkVersion = data.frameworkVersion;
    this.targetPlatform = data.targetPlatform;
    this.customTypes = data.customTypes;
  }

  getFileByName(name: string): CodeFile | undefined {
    return this.files.find(f => f.name === name);
  }

  getFilesByExtension(ext: string): CodeFile[] {
    return this.files.filter(f => f.name.endsWith(`.${ext}`));
  }

  getAllCode(): string {
    return this.files.map(f => `// ${f.name}\n${f.content}`).join('\n\n');
  }

  getTypeDefinitions(): string {
    const typeFiles = this.files.filter(f => 
      f.name.endsWith('.d.ts') || f.name.includes('types')
    );
    return typeFiles.map(f => f.content).join('\n\n');
  }

  static empty(): CodeContext {
    return new CodeContext({
      files: [],
      projectName: 'unknown'
    });
  }

  static fromJSON(json: Record<string, unknown>): CodeContext {
    return new CodeContext({
      files: (json.files as any[] || []).map(f => CodeFile.fromJSON(f)),
      projectName: String(json.projectName || 'unknown'),
      frameworkVersion: json.frameworkVersion ? String(json.frameworkVersion) : undefined,
      targetPlatform: json.targetPlatform ? String(json.targetPlatform) : undefined,
      customTypes: json.customTypes ? String(json.customTypes) : undefined
    });
  }
}

export class CodeFile {
  name: string;
  content: string;
  uri?: string;
  language?: string;

  constructor(data: {
    name: string;
    content: string;
    uri?: string;
    language?: string;
  }) {
    this.name = data.name;
    this.content = data.content;
    this.uri = data.uri;
    this.language = data.language;
  }

  get extension(): string {
    const parts = this.name.split('.');
    return parts.length > 1 ? parts[parts.length - 1] : '';
  }

  get isArkTS(): boolean {
    return this.extension === 'ets' || this.language === 'arkts';
  }

  get isUIComponent(): boolean {
    return this.extension === 'ets' && (
      this.name.includes('Component') || 
      this.name.includes('View') || 
      this.name.includes('Page')
    );
  }

  static fromJSON(json: Record<string, unknown>): CodeFile {
    return new CodeFile({
      name: String(json.name),
      content: String(json.content),
      uri: json.uri ? String(json.uri) : undefined,
      language: json.language ? String(json.language) : undefined
    });
  }
}
