import React, { useState } from 'react';
import { X, Download, ArrowLeft } from 'lucide-react';
import { PDFTool, FileUpload } from '../types';
import FileUploader from './FileUploader';
import { apiService } from '../services/api';

interface ToolModalProps {
  tool: PDFTool | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ToolModal({ tool, isOpen, onClose }: ToolModalProps) {
  const [selectedFiles, setSelectedFiles] = useState<FileUpload[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedFiles, setProcessedFiles] = useState<{name: string, downloadUrl: string}[]>([]);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || !tool) return null;

  const handleProcess = async () => {
    if (selectedFiles.length === 0) return;
    
    setIsProcessing(true);
    setError(null);
    
    try {
      // Step 1: Upload files
      const uploadedFiles = [];
      for (const file of selectedFiles) {
        file.status = 'processing';
        file.progress = 25;
        setSelectedFiles([...selectedFiles]);
        
        const uploadResult = await apiService.uploadFile(file.file);
        uploadedFiles.push(uploadResult);
        
        file.progress = 50;
        setSelectedFiles([...selectedFiles]);
      }

      // Step 2: Process files based on tool type
      let result;
      const fileIds = uploadedFiles.map(f => f.fileId);
      
      switch (tool.id) {
        case 'image-to-pdf':
          result = await apiService.imagesToPdf(fileIds);
          break;
        case 'pdf-to-image':
          result = await apiService.pdfToImages(fileIds[0]);
          break;
        case 'merge-pdf':
          result = await apiService.mergePdfs(fileIds);
          break;
        case 'split-pdf':
          result = await apiService.splitPdf(fileIds[0]);
          break;
        case 'compress-pdf':
          result = await apiService.compressPdf(fileIds[0]);
          break;
        case 'protect-pdf':
          // You'll need to collect password from user
          result = await apiService.protectPdf(fileIds[0], 'defaultpassword');
          break;
        case 'unlock-pdf':
          // You'll need to collect password from user
          result = await apiService.unlockPdf(fileIds[0], 'userpassword');
          break;
        case 'ocr-text-extract':
          result = await apiService.extractText(fileIds[0]);
          break;
        case 'word-to-pdf':
          result = await apiService.wordToPdf(fileIds[0]);
          break;
        case 'excel-to-pdf':
          result = await apiService.excelToPdf(fileIds[0]);
          break;
        case 'text-to-pdf':
          result = await apiService.textToPdf(fileIds[0]);
          break;
        default:
          throw new Error(`Tool ${tool.id} not implemented`);
      }

      // Step 3: Update progress and show result
      for (const file of selectedFiles) {
        file.progress = 100;
        file.status = 'completed';
      }
      setSelectedFiles([...selectedFiles]);
      
      setProcessedFiles(prev => [...prev, {
        name: result.filename,
        downloadUrl: result.downloadUrl || `/api/download/${result.filename}`
      }]);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Processing failed');
      for (const file of selectedFiles) {
        file.status = 'error';
      }
      setSelectedFiles([...selectedFiles]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = async (downloadUrl: string, filename: string) => {
    try {
      const blob = await apiService.downloadFile(filename);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      setError('Download failed');
    }
  };

  const getAcceptedTypes = () => {
    switch (tool.id) {
      case 'image-to-pdf':
        return { 'image/*': ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'] };
      case 'excel-to-pdf':
        return { 'application/vnd.ms-excel': ['.xls', '.xlsx'] };
      case 'word-to-pdf':
        return { 'application/msword': ['.doc', '.docx'] };
      case 'ppt-to-pdf':
        return { 'application/vnd.ms-powerpoint': ['.ppt', '.pptx'] };
      case 'text-to-pdf':
        return { 'text/*': ['.txt'] };
      default:
        return { 'application/pdf': ['.pdf'] };
    }
  };

  const getMaxFiles = () => {
    return tool.id === 'merge-pdf' ? 10 : 5;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
        
        <div className="relative w-full max-w-4xl bg-gray-900 rounded-2xl border border-gray-700 shadow-2xl">
          <div className="flex items-center justify-between p-6 border-b border-gray-700">
            <div className="flex items-center space-x-4">
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
              >
                <ArrowLeft className="h-5 w-5 text-gray-400" />
              </button>
              <div>
                <h2 className="text-xl font-semibold text-white">{tool.name}</h2>
                <p className="text-sm text-gray-400">{tool.description}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
            >
              <X className="h-5 w-5 text-gray-400" />
            </button>
          </div>

          <div className="p-6">
            <FileUploader
              onFilesSelected={setSelectedFiles}
              acceptedFileTypes={getAcceptedTypes()}
              maxFiles={getMaxFiles()}
              title={`Select files for ${tool.name}`}
              description="Choose the files you want to process"
            />

            {error && (
              <div className="mt-4 p-4 bg-red-900/20 border border-red-800 rounded-xl">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            {selectedFiles.length > 0 && (
              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <button
                  onClick={handleProcess}
                  disabled={isProcessing}
                  className="flex-1 inline-flex items-center justify-center px-6 py-3 border border-transparent text-sm font-medium rounded-xl text-white bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                >
                  {isProcessing ? 'Processing...' : `Process ${selectedFiles.length} file${selectedFiles.length > 1 ? 's' : ''}`}
                </button>
              </div>
            )}

            {processedFiles.length > 0 && (
              <div className="mt-8 p-4 bg-green-900/20 border border-green-800 rounded-xl">
                <h3 className="text-sm font-medium text-green-400 mb-3">✅ Processing Complete</h3>
                <div className="space-y-2">
                  {processedFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg">
                      <span className="text-sm text-gray-300">{file.name}</span>
                      <button
                        onClick={() => handleDownload(file.downloadUrl, file.name)}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                      >
                        <Download className="h-4 w-4" />
                        Download
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tool.features.length > 0 && (
              <div className="mt-8 p-4 bg-gray-800/30 rounded-xl border border-gray-700/50">
                <h3 className="text-sm font-medium text-white mb-3">Features</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {tool.features.map((feature, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <div className="w-1.5 h-1.5 bg-blue-400 rounded-full" />
                      <span className="text-sm text-gray-300">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}