import { logger } from '../utils/Logger';

export interface SessionContext {
  sessionId: string;
  createdAt: Date;
  lastAccessedAt: Date;
  data: Record<string, unknown>;
}

export class ContextManager {
  private sessions: Map<string, SessionContext> = new Map();
  private maxAgeMs: number = 3600000;
  private cleanupInterval: ReturnType<typeof setInterval>;

  constructor() {
    this.cleanupInterval = setInterval(() => this.cleanupExpiredSessions(), 60000);
  }

  createSession(sessionId: string): SessionContext {
    const context: SessionContext = {
      sessionId,
      createdAt: new Date(),
      lastAccessedAt: new Date(),
      data: {}
    };
    
    this.sessions.set(sessionId, context);
    logger.debug(`Created session: ${sessionId}`);
    
    return context;
  }

  getSession(sessionId: string): SessionContext | undefined {
    const context = this.sessions.get(sessionId);
    
    if (context) {
      context.lastAccessedAt = new Date();
    }
    
    return context;
  }

  updateSession(sessionId: string, data: Record<string, unknown>): void {
    let context = this.sessions.get(sessionId);
    
    if (!context) {
      context = this.createSession(sessionId);
    }
    
    context.data = { ...context.data, ...data };
    context.lastAccessedAt = new Date();
    
    logger.debug(`Updated session: ${sessionId}`);
  }

  deleteSession(sessionId: string): boolean {
    const deleted = this.sessions.delete(sessionId);
    if (deleted) {
      logger.debug(`Deleted session: ${sessionId}`);
    }
    return deleted;
  }

  private cleanupExpiredSessions(): void {
    const now = new Date();
    let deletedCount = 0;
    
    for (const [sessionId, context] of this.sessions) {
      const ageMs = now.getTime() - context.lastAccessedAt.getTime();
      if (ageMs > this.maxAgeMs) {
        this.sessions.delete(sessionId);
        deletedCount++;
      }
    }
    
    if (deletedCount > 0) {
      logger.debug(`Cleaned up ${deletedCount} expired sessions`);
    }
  }

  getSessionCount(): number {
    return this.sessions.size;
  }

  getAllSessions(): SessionContext[] {
    return Array.from(this.sessions.values());
  }

  shutdown(): void {
    clearInterval(this.cleanupInterval);
    this.sessions.clear();
  }
}

export const contextManager = new ContextManager();
