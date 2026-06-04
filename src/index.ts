import { Logger, LogLevel, logger } from './utils/Logger';
import { configManager } from './utils/Config';
import { McpServer } from './server/McpServer';

async function main(): Promise<void> {
  const logLevel = configManager.getLogLevel().toUpperCase() as LogLevel;
  Logger.setLevel(logLevel);

  logger.info('Starting ArkTS CodeGen MCP Server...');

  const server = new McpServer();

  process.on('SIGINT', async () => {
    logger.info('Received SIGINT, shutting down...');
    await server.stop();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    logger.info('Received SIGTERM, shutting down...');
    await server.stop();
    process.exit(0);
  });

  try {
    await server.start();
  } catch (error) {
    logger.error(`Failed to start server: ${(error as Error).message}`);
    process.exit(1);
  }
}

main().catch((error) => {
  logger.error(`Application error: ${(error as Error).message}`);
  process.exit(1);
});
