export interface PDFTool {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  features: string[];
}

export interface FileUpload {
  file: File;
  id: string;
  name: string;
  size: number;
  type: string;
  progress?: number;
  status: 'pending' | 'uploading' | 'processing' | 'completed' | 'error';
}

export interface ConversionResult {
  success: boolean;
  downloadUrl?: string;
  error?: string;
  fileName?: string;
}