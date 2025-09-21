import React from 'react';
import { 
  Image, 
  FileText, 
  Merge, 
  Split, 
  Minimize, 
  Lock, 
  Unlock, 
  ScanText,
  FileSpreadsheet,
  FileImage,
  Type,
  RotateCcw
} from 'lucide-react';
import ToolCard from './ToolCard';
import { PDFTool } from '../types';

interface ToolsGridProps {
  onToolSelect: (tool: PDFTool) => void;
}

export default function ToolsGrid({ onToolSelect }: ToolsGridProps) {
  const tools: (PDFTool & { icon: React.ElementType })[] = [
    {
      id: 'image-to-pdf',
      name: 'Image to PDF',
      description: 'Convert JPG, PNG, and other image formats to PDF documents',
      icon: Image,
      category: 'convert',
      features: ['Batch conversion', 'Quality control', 'Custom layouts']
    },
    {
      id: 'pdf-to-image',
      name: 'PDF to Images',
      description: 'Extract images from PDF files or convert PDF pages to images',
      icon: FileImage,
      category: 'convert',
      features: ['High resolution', 'Multiple formats', 'Page selection']
    },
    {
      id: 'merge-pdf',
      name: 'Merge PDFs',
      description: 'Combine multiple PDF files into a single document',
      icon: Merge,
      category: 'edit',
      features: ['Drag & drop order', 'Page ranges', 'Bookmarks']
    },
    {
      id: 'split-pdf',
      name: 'Split PDF',
      description: 'Split large PDF files into smaller documents or single pages',
      icon: Split,
      category: 'edit',
      features: ['Custom ranges', 'Single pages', 'Batch processing']
    },
    {
      id: 'compress-pdf',
      name: 'Compress PDF',
      description: 'Reduce PDF file size while maintaining quality',
      icon: Minimize,
      category: 'optimize',
      features: ['Smart compression', 'Quality levels', 'Batch processing']
    },
    {
      id: 'protect-pdf',
      name: 'Protect PDF',
      description: 'Add password protection and security to your PDF files',
      icon: Lock,
      category: 'security',
      features: ['Password protection', 'Permissions', 'Encryption']
    },
    {
      id: 'unlock-pdf',
      name: 'Unlock PDF',
      description: 'Remove password protection from encrypted PDF files',
      icon: Unlock,
      category: 'security',
      features: ['Password removal', 'Batch unlock', 'Security bypass']
    },
    {
      id: 'ocr-pdf',
      name: 'OCR Text Extract',
      description: 'Extract text from scanned PDFs and images using OCR technology',
      icon: ScanText,
      category: 'extract',
      features: ['Multi-language', 'High accuracy', 'Searchable PDFs']
    },
    {
      id: 'excel-to-pdf',
      name: 'Excel to PDF',
      description: 'Convert Excel spreadsheets to PDF format',
      icon: FileSpreadsheet,
      category: 'convert',
      features: ['All sheet types', 'Formatting preserved', 'Batch conversion']
    },
    {
      id: 'word-to-pdf',
      name: 'Word to PDF',
      description: 'Convert Word documents to PDF format',
      icon: FileText,
      category: 'convert',
      features: ['DOCX support', 'Formatting preserved', 'Font embedding']
    },
    {
      id: 'ppt-to-pdf',
      name: 'PowerPoint to PDF',
      description: 'Convert PowerPoint presentations to PDF format',
      icon: FileText,
      category: 'convert',
      features: ['Slide layouts', 'Animation preserved', 'Speaker notes']
    },
    {
      id: 'text-to-pdf',
      name: 'Text to PDF',
      description: 'Create PDF documents from plain text files',
      icon: Type,
      category: 'convert',
      features: ['Font selection', 'Page formatting', 'Custom margins']
    }
  ];

  return (
    <section id="tools" className="py-20 px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Complete PDF Toolkit
          </h2>
          <p className="mt-4 text-lg text-gray-400">
            Everything you need to work with PDF documents, all in one place
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {tools.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              icon={tool.icon}
              onClick={() => onToolSelect(tool)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}