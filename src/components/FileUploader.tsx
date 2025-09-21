import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File, X, CheckCircle, AlertCircle } from 'lucide-react';
import { FileUpload } from '../types';

interface FileUploaderProps {
  onFilesSelected: (files: FileUpload[]) => void;
  acceptedFileTypes?: { [key: string]: string[] };
  maxFiles?: number;
  title: string;
  description: string;
}

export default function FileUploader({
  onFilesSelected,
  acceptedFileTypes = { 'application/pdf': ['.pdf'] },
  maxFiles = 5,
  title,
  description
}: FileUploaderProps) {
  const [files, setFiles] = useState<FileUpload[]>([]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles: FileUpload[] = acceptedFiles.map((file, index) => ({
      file,
      id: `${Date.now()}-${index}`,
      name: file.name,
      size: file.size,
      type: file.type,
      status: 'pending'
    }));

    setFiles(prev => [...prev, ...newFiles]);
    onFilesSelected([...files, ...newFiles]);
  }, [files, onFilesSelected]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: acceptedFileTypes,
    maxFiles,
    multiple: maxFiles > 1
  });

  const removeFile = (id: string) => {
    const updatedFiles = files.filter(file => file.id !== id);
    setFiles(updatedFiles);
    onFilesSelected(updatedFiles);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStatusIcon = (status: FileUpload['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-400" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-400" />;
      default:
        return <File className="h-5 w-5 text-gray-400" />;
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        {...getRootProps()}
        className={`
          relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300
          ${isDragActive && !isDragReject 
            ? 'border-blue-400 bg-blue-500/10' 
            : isDragReject 
            ? 'border-red-400 bg-red-500/10' 
            : 'border-gray-600 hover:border-gray-500 bg-gray-800/30'
          }
        `}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center space-y-4">
          <div className={`
            p-4 rounded-full transition-colors duration-300
            ${isDragActive && !isDragReject 
              ? 'bg-blue-500/20 text-blue-400' 
              : isDragReject 
              ? 'bg-red-500/20 text-red-400' 
              : 'bg-gray-700/50 text-gray-400'
            }
          `}>
            <Upload className="h-8 w-8" />
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
            <p className="text-gray-400 text-sm">{description}</p>
          </div>
          
          {isDragActive ? (
            <p className="text-blue-400 font-medium">
              {isDragReject ? 'File type not supported' : 'Drop files here...'}
            </p>
          ) : (
            <p className="text-gray-400">
              Drag & drop files here, or <span className="text-blue-400">click to browse</span>
            </p>
          )}
        </div>
      </div>

      {files.length > 0 && (
        <div className="mt-6 space-y-2">
          <h4 className="text-sm font-medium text-gray-300 mb-3">Selected Files</h4>
          {files.map((file) => (
            <div
              key={file.id}
              className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-700/50"
            >
              <div className="flex items-center space-x-3 flex-1 min-w-0">
                {getStatusIcon(file.status)}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{file.name}</p>
                  <p className="text-xs text-gray-400">{formatFileSize(file.size)}</p>
                </div>
              </div>
              
              {file.progress !== undefined && file.status === 'processing' && (
                <div className="w-20 bg-gray-700 rounded-full h-2 mx-3">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${file.progress}%` }}
                  />
                </div>
              )}
              
              <button
                onClick={() => removeFile(file.id)}
                className="p-1 hover:bg-gray-700 rounded-full transition-colors"
              >
                <X className="h-4 w-4 text-gray-400 hover:text-red-400" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}