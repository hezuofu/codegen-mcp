import * as fs from 'fs';
import * as path from 'path';
import { logger } from './Logger';

export class FileUtils {
  static readFile(filePath: string): string {
    try {
      return fs.readFileSync(filePath, 'utf-8');
    } catch (error) {
      logger.error(`Failed to read file: ${filePath}`, error);
      throw error;
    }
  }

  static writeFile(filePath: string, content: string): void {
    try {
      this.ensureDirectoryExists(path.dirname(filePath));
      fs.writeFileSync(filePath, content, 'utf-8');
    } catch (error) {
      logger.error(`Failed to write file: ${filePath}`, error);
      throw error;
    }
  }

  static appendFile(filePath: string, content: string): void {
    try {
      this.ensureDirectoryExists(path.dirname(filePath));
      fs.appendFileSync(filePath, content, 'utf-8');
    } catch (error) {
      logger.error(`Failed to append file: ${filePath}`, error);
      throw error;
    }
  }

  static fileExists(filePath: string): boolean {
    try {
      return fs.existsSync(filePath);
    } catch (error) {
      logger.error(`Error checking file existence: ${filePath}`, error);
      return false;
    }
  }

  static directoryExists(dirPath: string): boolean {
    try {
      const stats = fs.statSync(dirPath);
      return stats.isDirectory();
    } catch (error) {
      return false;
    }
  }

  static ensureDirectoryExists(dirPath: string): void {
    if (!this.directoryExists(dirPath)) {
      try {
        fs.mkdirSync(dirPath, { recursive: true });
        logger.debug(`Created directory: ${dirPath}`);
      } catch (error) {
        logger.error(`Failed to create directory: ${dirPath}`, error);
        throw error;
      }
    }
  }

  static listFiles(dirPath: string, extension?: string): string[] {
    try {
      if (!this.directoryExists(dirPath)) {
        return [];
      }
      const files = fs.readdirSync(dirPath);
      return files
        .map(file => path.join(dirPath, file))
        .filter(filePath => {
          const stats = fs.statSync(filePath);
          const isFile = stats.isFile();
          const matchesExtension = !extension || filePath.endsWith(`.${extension}`);
          return isFile && matchesExtension;
        });
    } catch (error) {
      logger.error(`Failed to list files in directory: ${dirPath}`, error);
      return [];
    }
  }

  static listDirectories(dirPath: string): string[] {
    try {
      if (!this.directoryExists(dirPath)) {
        return [];
      }
      const files = fs.readdirSync(dirPath);
      return files
        .map(file => path.join(dirPath, file))
        .filter(filePath => {
          const stats = fs.statSync(filePath);
          return stats.isDirectory();
        });
    } catch (error) {
      logger.error(`Failed to list directories: ${dirPath}`, error);
      return [];
    }
  }

  static deleteFile(filePath: string): void {
    try {
      if (this.fileExists(filePath)) {
        fs.unlinkSync(filePath);
        logger.debug(`Deleted file: ${filePath}`);
      }
    } catch (error) {
      logger.error(`Failed to delete file: ${filePath}`, error);
      throw error;
    }
  }

  static copyFile(source: string, destination: string): void {
    try {
      this.ensureDirectoryExists(path.dirname(destination));
      fs.copyFileSync(source, destination);
      logger.debug(`Copied file: ${source} -> ${destination}`);
    } catch (error) {
      logger.error(`Failed to copy file: ${source} -> ${destination}`, error);
      throw error;
    }
  }

  static getFileSize(filePath: string): number {
    try {
      const stats = fs.statSync(filePath);
      return stats.size;
    } catch (error) {
      logger.error(`Failed to get file size: ${filePath}`, error);
      return 0;
    }
  }

  static getLastModified(filePath: string): Date | null {
    try {
      const stats = fs.statSync(filePath);
      return stats.mtime;
    } catch (error) {
      logger.error(`Failed to get last modified time: ${filePath}`, error);
      return null;
    }
  }

  static readJsonFile<T>(filePath: string): T {
    try {
      const content = this.readFile(filePath);
      return JSON.parse(content) as T;
    } catch (error) {
      logger.error(`Failed to read JSON file: ${filePath}`, error);
      throw error;
    }
  }

  static writeJsonFile<T>(filePath: string, data: T, pretty: boolean = true): void {
    try {
      const content = pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data);
      this.writeFile(filePath, content);
    } catch (error) {
      logger.error(`Failed to write JSON file: ${filePath}`, error);
      throw error;
    }
  }
}
