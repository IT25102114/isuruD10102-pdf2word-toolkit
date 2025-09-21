const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

// File utility functions
class FileUtils {
  static async ensureDirectory(dirPath) {
    try {
      await fs.access(dirPath);
    } catch {
      await fs.mkdir(dirPath, { recursive: true });
    }
  }

  static async findFileById(fileId, directory = 'uploads') {
    try {
      const files = await fs.readdir(directory);
      const file = files.find(f => f.startsWith(fileId));
      if (!file) throw new Error('File not found');
      return path.join(directory, file);
    } catch (error) {
      throw new Error(`File not found: ${fileId}`);
    }
  }

  static async saveProcessedFile(buffer, originalName, extension, directory = 'processed') {
    await this.ensureDirectory(directory);
    
    const filename = `${uuidv4()}-${Date.now()}-${path.parse(originalName).name}.${extension}`;
    const filePath = path.join(directory, filename);
    
    await fs.writeFile(filePath, buffer);
    return { filename, filePath };
  }

  static formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  static getFileExtension(filename) {
    return path.extname(filename).toLowerCase();
  }

  static isValidFileType(mimetype, allowedTypes) {
    return allowedTypes.includes(mimetype);
  }

  static async getFileInfo(filePath) {
    try {
      const stats = await fs.stat(filePath);
      return {
        size: stats.size,
        created: stats.birthtime,
        modified: stats.mtime,
        isFile: stats.isFile(),
        isDirectory: stats.isDirectory()
      };
    } catch (error) {
      throw new Error('Unable to get file information');
    }
  }

  static async deleteFile(filePath) {
    try {
      await fs.unlink(filePath);
      return true;
    } catch (error) {
      console.error('Error deleting file:', error);
      return false;
    }
  }

  static async cleanupOldFiles(directory, maxAge = 3600000) {
    try {
      const files = await fs.readdir(directory);
      const now = Date.now();
      
      for (const file of files) {
        const filePath = path.join(directory, file);
        const stats = await fs.stat(filePath);
        
        if (now - stats.mtime.getTime() > maxAge) {
          await this.deleteFile(filePath);
          console.log(`Cleaned up old file: ${file}`);
        }
      }
    } catch (error) {
      console.error(`Error cleaning up ${directory}:`, error);
    }
  }

  static generateUniqueFilename(originalName, extension) {
    const baseName = path.parse(originalName).name;
    const timestamp = Date.now();
    const uuid = uuidv4().split('-')[0];
    return `${baseName}-${timestamp}-${uuid}.${extension}`;
  }

  static async copyFile(source, destination) {
    try {
      await fs.copyFile(source, destination);
      return true;
    } catch (error) {
      console.error('Error copying file:', error);
      return false;
    }
  }

  static async moveFile(source, destination) {
    try {
      await fs.rename(source, destination);
      return true;
    } catch (error) {
      console.error('Error moving file:', error);
      return false;
    }
  }
}

module.exports = FileUtils;