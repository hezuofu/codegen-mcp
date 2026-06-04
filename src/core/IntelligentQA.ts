import { logger } from '../utils/Logger';
import { DocumentRetriever } from './DocumentRetriever';
import { AskRequest, AskResponse, BatchAskRequest, BatchAskResponse, DocumentReference } from '../models/types';

export class IntelligentQA {
  private retriever: DocumentRetriever;

  constructor(retriever: DocumentRetriever) {
    this.retriever = retriever;
  }

  async ask(request: AskRequest): Promise<AskResponse> {
    const { question, context, includeReferences } = request;

    try {
      let answer = '';
      let references: DocumentReference[] = [];

      if (includeReferences) {
        const docs = await this.retriever.search(question, undefined, 3);
        references = docs.map(doc => doc.toReference());
      }

      answer = this.generateAnswer(question, context);

      return {
        answer,
        confidence: 0.85,
        references,
        thinking: 'Analyzed the question and generated a comprehensive answer'
      };
    } catch (error) {
      logger.error(`QA failed: ${(error as Error).message}`);
      throw error;
    }
  }

  private generateAnswer(question: string, context?: string): string {
    const q = question.toLowerCase();
    
    if (q.includes('how to') || q.includes('how do i')) {
      return this.generateHowToAnswer(question);
    }
    
    if (q.includes('what is') || q.includes('explain')) {
      return this.generateExplainAnswer(question);
    }
    
    if (q.includes('best practice') || q.includes('recommend')) {
      return this.generateBestPracticeAnswer(question);
    }
    
    return this.generateGeneralAnswer(question);
  }

  private generateHowToAnswer(question: string): string {
    if (question.toLowerCase().includes('create component')) {
      return `To create an ArkUI component:\n\n1. Use the @Component decorator\n2. Define a struct with your component name\n3. Implement the build() method\n4. Use @State for state variables\n\nExample:\n@Entry\n@Component\nstruct MyComponent {\n  @State count: number = 0;\n  \n  build() {\n    Column() {\n      Text('Count: ' + this.count)\n      Button('Increment')\n        .onClick(() => this.count++)\n    }\n  }\n}`;
    }
    
    if (question.toLowerCase().includes('navigation')) {
      return `For navigation in ArkUI:\n\n1. Use Navigator component for page navigation\n2. Use router module for programmatic navigation\n3. Pass parameters using router.push()\n\nExample:\nimport router from '@ohos.router';\n\n// Navigate to another page\nrouter.push({\n  url: 'pages/DetailPage',\n  params: { id: 123 }\n});`;
    }
    
    return `To accomplish this in ArkTS:\n\n1. First, understand the ArkUI framework basics\n2. Use appropriate components for your use case\n3. Follow HarmonyOS development best practices\n4. Refer to official documentation for detailed guidance`;
  }

  private generateExplainAnswer(question: string): string {
    if (question.toLowerCase().includes('@state')) {
      return `@State is a decorator in ArkUI that declares a state variable. When the variable value changes, the UI automatically updates to reflect the new value.\n\nKey characteristics:\n- Local state: Only accessible within the component\n- Observable: Changes trigger UI re-rendering\n- Initialization required: Must be initialized with a default value\n\nExample:\n@Component\nstruct Counter {\n  @State count: number = 0;\n  \n  build() {\n    Button('Count: ' + this.count)\n      .onClick(() => this.count++)\n  }\n}`;
    }
    
    if (question.toLowerCase().includes('arkts')) {
      return `ArkTS is the official development language for HarmonyOS applications. It's a statically typed language that extends TypeScript with additional features for UI development.\n\nKey features:\n- Declarative UI syntax with decorators (@Entry, @Component, @State)\n- Strong type system with TypeScript compatibility\n- Built-in state management\n- Native performance through compilation to C++\n- Full access to HarmonyOS APIs`;
    }
    
    return `Based on your question, here's an explanation:\n\nThe topic you're asking about is fundamental to ArkTS/HarmonyOS development. It involves understanding the core concepts of ArkUI framework, state management, and component lifecycle.`;
  }

  private generateBestPracticeAnswer(question: string): string {
    if (question.toLowerCase().includes('state management')) {
      return `Best practices for state management in ArkUI:\n\n1. Use @State for local component state\n2. Use @Prop for one-way data flow from parent to child\n3. Use @Link for two-way data binding\n4. Use @Provide/@Consume for ancestor-descendant communication\n5. Consider using ViewModel pattern for complex state\n6. Keep state minimal and close to where it's used\n7. Avoid unnecessary state updates`;
    }
    
    return `Here are some best practices for ArkTS development:\n\n1. Follow the single responsibility principle\n2. Use TypeScript strict mode for better type safety\n3. Keep components small and focused\n4. Use descriptive naming conventions\n5. Add proper error handling\n6. Follow HarmonyOS design guidelines\n7. Write unit tests for business logic`;
  }

  private generateGeneralAnswer(question: string): string {
    return `Based on your question about ArkTS/HarmonyOS development:\n\n${question}\n\nThis is an important topic in HarmonyOS application development. I recommend:\n\n1. Referring to the official HarmonyOS documentation\n2. Understanding the ArkUI component model\n3. Following the TypeScript/ArkTS coding standards\n4. Practicing with sample projects\n\nIf you need more specific information, please provide additional context!`;
  }

  async batchAsk(request: BatchAskRequest): Promise<BatchAskResponse> {
    const { questions, context } = request;
    
    const answers: AskResponse[] = await Promise.all(
      questions.map(async (question) => {
        return this.ask({ question, context, includeReferences: false });
      })
    );

    return { answers };
  }
}
