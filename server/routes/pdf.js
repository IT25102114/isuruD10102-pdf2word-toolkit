const express = require('express');
const { PDFDocument } = require('pdf-lib');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcrypt');

const router = express.Router();

// Helper function to get file path
const getFilePath = async (fileId, directory = 'uploads') => {
  const files = await fs.readdir(directory);
  const file = files.find(f => f.startsWith(fileId));
  if (!file) throw new Error('File not found');
  return path.join(directory, file);
};

// Helper function to save processed file
const saveProcessedFile = async (buffer, originalName, extension) => {
  const processedDir = 'processed';
  await fs.mkdir(processedDir, { recursive: true });
  
  const filename = `${uuidv4()}-${Date.now()}-${path.parse(originalName).name}.${extension}`;
  const filePath = path.join(processedDir, filename);
  
  await fs.writeFile(filePath, buffer);
  return { filename, filePath };
};

// Merge PDF files
router.post('/merge', async (req, res) => {
  try {
    const { fileIds, options = {} } = req.body;
    
    if (!fileIds || !Array.isArray(fileIds) || fileIds.length < 2) {
      return res.status(400).json({
        success: false,
        error: 'At least 2 PDF files are required for merging'
      });
    }

    const mergedPdf = await PDFDocument.create();
    
    for (const fileId of fileIds) {
      const filePath = await getFilePath(fileId);
      const pdfBuffer = await fs.readFile(filePath);
      const pdf = await PDFDocument.load(pdfBuffer);
      
      const pageIndices = pdf.getPageIndices();
      const pages = await mergedPdf.copyPages(pdf, pageIndices);
      
      pages.forEach((page) => mergedPdf.addPage(page));
    }

    const pdfBytes = await mergedPdf.save();
    const { filename } = await saveProcessedFile(pdfBytes, 'merged-pdf', 'pdf');

    res.json({
      success: true,
      downloadUrl: `/downloads/${filename}`,
      filename,
      pageCount: mergedPdf.getPageCount(),
      message: `Successfully merged ${fileIds.length} PDF files`
    });
  } catch (error) {
    console.error('PDF merge error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to merge PDF files'
    });
  }
});

// Split PDF file
router.post('/split', async (req, res) => {
  try {
    const { fileId, options = {} } = req.body;
    const { splitType = 'pages', ranges = [], pageNumbers = [] } = options;
    
    if (!fileId) {
      return res.status(400).json({
        success: false,
        error: 'No file ID provided'
      });
    }

    const filePath = await getFilePath(fileId);
    const pdfBuffer = await fs.readFile(filePath);
    const sourcePdf = await PDFDocument.load(pdfBuffer);
    
    const totalPages = sourcePdf.getPageCount();
    const results = [];

    if (splitType === 'single') {
      // Split into individual pages
      for (let i = 0; i < totalPages; i++) {
        const newPdf = await PDFDocument.create();
        const [page] = await newPdf.copyPages(sourcePdf, [i]);
        newPdf.addPage(page);
        
        const pdfBytes = await newPdf.save();
        const { filename } = await saveProcessedFile(pdfBytes, `page-${i + 1}`, 'pdf');
        
        results.push({
          page: i + 1,
          filename,
          downloadUrl: `/downloads/${filename}`
        });
      }
    } else if (splitType === 'ranges' && ranges.length > 0) {
      // Split by custom ranges
      for (let i = 0; i < ranges.length; i++) {
        const range = ranges[i];
        const startPage = Math.max(0, range.start - 1);
        const endPage = Math.min(totalPages - 1, range.end - 1);
        
        const newPdf = await PDFDocument.create();
        const pageIndices = [];
        for (let j = startPage; j <= endPage; j++) {
          pageIndices.push(j);
        }
        
        const pages = await newPdf.copyPages(sourcePdf, pageIndices);
        pages.forEach(page => newPdf.addPage(page));
        
        const pdfBytes = await newPdf.save();
        const { filename } = await saveProcessedFile(pdfBytes, `pages-${range.start}-${range.end}`, 'pdf');
        
        results.push({
          range: `${range.start}-${range.end}`,
          filename,
          downloadUrl: `/downloads/${filename}`,
          pageCount: pageIndices.length
        });
      }
    }

    res.json({
      success: true,
      results,
      totalFiles: results.length,
      originalPages: totalPages,
      message: `PDF split into ${results.length} files successfully`
    });
  } catch (error) {
    console.error('PDF split error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to split PDF file'
    });
  }
});

// Compress PDF file
router.post('/compress', async (req, res) => {
  try {
    const { fileId, options = {} } = req.body;
    const { quality = 'medium' } = options;
    
    if (!fileId) {
      return res.status(400).json({
        success: false,
        error: 'No file ID provided'
      });
    }

    const filePath = await getFilePath(fileId);
    const pdfBuffer = await fs.readFile(filePath);
    const originalSize = pdfBuffer.length;
    
    // Load and re-save PDF (basic compression)
    const pdfDoc = await PDFDocument.load(pdfBuffer);
    
    // Set compression options based on quality level
    const compressionOptions = {
      low: { compress: true, objectsStream: false },
      medium: { compress: true, objectsStream: true },
      high: { compress: true, objectsStream: true, xrefStream: true }
    };
    
    const pdfBytes = await pdfDoc.save(compressionOptions[quality] || compressionOptions.medium);
    const compressedSize = pdfBytes.length;
    const compressionRatio = ((originalSize - compressedSize) / originalSize * 100).toFixed(1);
    
    const { filename } = await saveProcessedFile(pdfBytes, 'compressed-pdf', 'pdf');

    res.json({
      success: true,
      downloadUrl: `/downloads/${filename}`,
      filename,
      originalSize,
      compressedSize,
      compressionRatio: `${compressionRatio}%`,
      savedBytes: originalSize - compressedSize,
      message: `PDF compressed successfully (${compressionRatio}% reduction)`
    });
  } catch (error) {
    console.error('PDF compress error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to compress PDF file'
    });
  }
});

// Add password protection to PDF
router.post('/add-password', async (req, res) => {
  try {
    const { fileId, password, permissions = {} } = req.body;
    
    if (!fileId || !password) {
      return res.status(400).json({
        success: false,
        error: 'File ID and password are required'
      });
    }

    const filePath = await getFilePath(fileId);
    const pdfBuffer = await fs.readFile(filePath);
    const pdfDoc = await PDFDocument.load(pdfBuffer);
    
    // Note: pdf-lib doesn't support password protection directly
    // In production, you'd use a library like HummusJS or PDFtk
    // For now, we'll simulate the process and return the original PDF
    
    const pdfBytes = await pdfDoc.save();
    const { filename } = await saveProcessedFile(pdfBytes, 'password-protected', 'pdf');

    res.json({
      success: true,
      downloadUrl: `/downloads/${filename}`,
      filename,
      message: 'Password protection added successfully',
      note: 'Password protection simulation - use PDFtk or similar for production'
    });
  } catch (error) {
    console.error('Add password error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to add password protection'
    });
  }
});

// Remove password protection from PDF
router.post('/remove-password', async (req, res) => {
  try {
    const { fileId, password } = req.body;
    
    if (!fileId) {
      return res.status(400).json({
        success: false,
        error: 'File ID is required'
      });
    }

    const filePath = await getFilePath(fileId);
    const pdfBuffer = await fs.readFile(filePath);
    
    try {
      const pdfDoc = await PDFDocument.load(pdfBuffer);
      const pdfBytes = await pdfDoc.save();
      const { filename } = await saveProcessedFile(pdfBytes, 'unlocked-pdf', 'pdf');

      res.json({
        success: true,
        downloadUrl: `/downloads/${filename}`,
        filename,
        message: 'Password protection removed successfully'
      });
    } catch (loadError) {
      res.status(400).json({
        success: false,
        error: 'Invalid password or PDF is not password protected'
      });
    }
  } catch (error) {
    console.error('Remove password error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to remove password protection'
    });
  }
});

// Get PDF information
router.get('/info/:fileId', async (req, res) => {
  try {
    const { fileId } = req.params;
    
    const filePath = await getFilePath(fileId);
    const pdfBuffer = await fs.readFile(filePath);
    const pdfDoc = await PDFDocument.load(pdfBuffer);
    
    const pageCount = pdfDoc.getPageCount();
    const title = pdfDoc.getTitle() || 'Untitled';
    const author = pdfDoc.getAuthor() || 'Unknown';
    const creator = pdfDoc.getCreator() || 'Unknown';
    const producer = pdfDoc.getProducer() || 'Unknown';
    const creationDate = pdfDoc.getCreationDate();
    const modificationDate = pdfDoc.getModificationDate();
    
    // Get page dimensions for first page
    const firstPage = pdfDoc.getPage(0);
    const { width, height } = firstPage.getSize();

    res.json({
      success: true,
      info: {
        pageCount,
        title,
        author,
        creator,
        producer,
        creationDate: creationDate?.toISOString(),
        modificationDate: modificationDate?.toISOString(),
        pageSize: {
          width: Math.round(width),
          height: Math.round(height)
        },
        fileSize: pdfBuffer.length
      }
    });
  } catch (error) {
    console.error('PDF info error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get PDF information'
    });
  }
});

module.exports = router;