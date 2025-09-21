// API service for PDF operations
const API_BASE_URL = import.meta.env.PROD 
  ? 'https://isuruD10102-pdf2word-toolkit-production.up.railway.app/api'
  : 'http://localhost:3001/api';

export interface UploadResponse {
  success: boolean;
  fileId: string;
  filename: string;
  originalName: string;
  size: number;
  mimeType: string;
  uploadedAt: string;
}

export interface ProcessResponse {
  success: boolean;
  filename: string;
  downloadUrl: string;
  message?: string;
}

class ApiService {
  // Upload single file
  async uploadFile(file: File): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/upload/single`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`);
    }

    return response.json();
  }

  // Upload multiple files
  async uploadFiles(files: File[]): Promise<UploadResponse[]> {
    const formData = new FormData();
    files.forEach(file => formData.append('files', file));

    const response = await fetch(`${API_BASE_URL}/upload/multiple`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`);
    }

    return response.json();
  }

  // Convert images to PDF
  async imagesToPdf(fileIds: string[], options: any = {}): Promise<ProcessResponse> {
    const response = await fetch(`${API_BASE_URL}/convert/image-to-pdf`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileIds, options }),
    });

    if (!response.ok) {
      throw new Error(`Conversion failed: ${response.statusText}`);
    }

    return response.json();
  }

  // Convert PDF to images
  async pdfToImages(fileId: string, options: any = {}): Promise<ProcessResponse> {
    const response = await fetch(`${API_BASE_URL}/convert/pdf-to-images`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileId, options }),
    });

    if (!response.ok) {
      throw new Error(`Conversion failed: ${response.statusText}`);
    }

    return response.json();
  }

  // Merge PDFs
  async mergePdfs(fileIds: string[], options: any = {}): Promise<ProcessResponse> {
    const response = await fetch(`${API_BASE_URL}/pdf/merge`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileIds, options }),
    });

    if (!response.ok) {
      throw new Error(`Merge failed: ${response.statusText}`);
    }

    return response.json();
  }

  // Split PDF
  async splitPdf(fileId: string, options: any = {}): Promise<ProcessResponse> {
    const response = await fetch(`${API_BASE_URL}/pdf/split`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileId, options }),
    });

    if (!response.ok) {
      throw new Error(`Split failed: ${response.statusText}`);
    }

    return response.json();
  }

  // Compress PDF
  async compressPdf(fileId: string, options: any = {}): Promise<ProcessResponse> {
    const response = await fetch(`${API_BASE_URL}/pdf/compress`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileId, options }),
    });

    if (!response.ok) {
      throw new Error(`Compression failed: ${response.statusText}`);
    }

    return response.json();
  }

  // Add password to PDF
  async protectPdf(fileId: string, password: string, permissions: any = {}): Promise<ProcessResponse> {
    const response = await fetch(`${API_BASE_URL}/pdf/add-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileId, password, permissions }),
    });

    if (!response.ok) {
      throw new Error(`Protection failed: ${response.statusText}`);
    }

    return response.json();
  }

  // Remove password from PDF
  async unlockPdf(fileId: string, password: string): Promise<ProcessResponse> {
    const response = await fetch(`${API_BASE_URL}/pdf/remove-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileId, password }),
    });

    if (!response.ok) {
      throw new Error(`Unlock failed: ${response.statusText}`);
    }

    return response.json();
  }

  // OCR text extraction
  async extractText(fileId: string, options: any = {}): Promise<ProcessResponse> {
    const response = await fetch(`${API_BASE_URL}/ocr/extract-text`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileId, options }),
    });

    if (!response.ok) {
      throw new Error(`OCR failed: ${response.statusText}`);
    }

    return response.json();
  }

  // Convert Word to PDF
  async wordToPdf(fileId: string, options: any = {}): Promise<ProcessResponse> {
    const response = await fetch(`${API_BASE_URL}/convert/word-to-pdf`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileId, options }),
    });

    if (!response.ok) {
      throw new Error(`Conversion failed: ${response.statusText}`);
    }

    return response.json();
  }

  // Convert Excel to PDF
  async excelToPdf(fileId: string, options: any = {}): Promise<ProcessResponse> {
    const response = await fetch(`${API_BASE_URL}/convert/excel-to-pdf`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileId, options }),
    });

    if (!response.ok) {
      throw new Error(`Conversion failed: ${response.statusText}`);
    }

    return response.json();
  }

  // Convert Text to PDF
  async textToPdf(fileId: string, options: any = {}): Promise<ProcessResponse> {
    const response = await fetch(`${API_BASE_URL}/convert/text-to-pdf`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileId, options }),
    });

    if (!response.ok) {
      throw new Error(`Conversion failed: ${response.statusText}`);
    }

    return response.json();
  }

  // Download processed file
  async downloadFile(filename: string): Promise<Blob> {
    const response = await fetch(`${API_BASE_URL}/download/${filename}`);
    
    if (!response.ok) {
      throw new Error(`Download failed: ${response.statusText}`);
    }

    return response.blob();
  }
}

export const apiService = new ApiService();