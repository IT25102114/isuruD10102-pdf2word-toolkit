const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const { PDFDocument } = require('pdf-lib');
const sharp = require('sharp');

const router = express.Router();

// Helper function to get file path
const getFilePath = async (fileId, directory = 'uploads') => {
  const files = await fs.readdir(directory);
  const file = files.find(f => f.startsWith(fileId));
  if (!file) throw new Error('File not found');
  return path.join(directory, file);
};

// Extract text from PDF (basic text extraction)
router.post('/extract-text', async (req, res) => {
  try {
    const { fileId, options = {} } = req.body;
    
    if (!fileId) {
      return res.status(400).json({
        success: false,
        error: 'No file ID provided'
      });
    }

    const filePath = await getFilePath(fileId);
    const pdfBuffer = await fs.readFile(filePath);
    
    // Note: pdf-lib doesn't have built-in text extraction
    // In production, use libraries like pdf-parse, pdf2json, or Tesseract.js for OCR
    
    try {
      const pdfDoc = await PDFDocument.load(pdfBuffer);
      const pageCount = pdfDoc.getPageCount();
      
      // Simulate text extraction
      const extractedText = {
        pages: [],
        fullText: '',
        pageCount,
        hasText: true
      };
      
      for (let i = 0; i < pageCount; i++) {
        // In production, implement actual text extraction here
        const pageText = `[Page ${i + 1} text would be extracted here using proper OCR/text extraction library]`;
        extractedText.pages.push({
          pageNumber: i + 1,
          text: pageText
        });
        extractedText.fullText += pageText + '\n\n';
      }

      res.json({
        success: true,
        extractedText,
        message: 'Text extraction completed',
        note: 'This is a simulation - implement proper OCR for production'
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: 'Invalid PDF file or file is corrupted'
      });
    }
  } catch (error) {
    console.error('OCR extract text error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to extract text from PDF'
    });
  }
});

// OCR for images
router.post('/image-ocr', async (req, res) => {
  try {
    const { fileId, options = {} } = req.body;
    const { language = 'eng' } = options;
    
    if (!fileId) {
      return res.status(400).json({
        success: false,
        error: 'No file ID provided'
      });
    }

    const filePath = await getFilePath(fileId);
    const imageBuffer = await fs.readFile(filePath);
    
    // Process image for better OCR results
    const processedImage = await sharp(imageBuffer)
      .greyscale()
      .normalize()
      .sharpen()
      .toBuffer();
    
    // Note: In production, integrate with Tesseract.js or Google Vision API
    const ocrResult = {
      text: '[OCR text extraction would be performed here using Tesseract.js or similar]',
      confidence: 85.5,
      language,
      wordCount: 0,
      lines: [],
      blocks: []
    };
    
    // Simulate word count
    ocrResult.wordCount = ocrResult.text.split(' ').length;

    res.json({
      success: true,
      ocrResult,
      message: 'OCR processing completed',
      note: 'This is a simulation - implement Tesseract.js for production'
    });
  } catch (error) {
    console.error('Image OCR error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to perform OCR on image'
    });
  }
});

// Create searchable PDF from scanned PDF
router.post('/make-searchable', async (req, res) => {
  try {
    const { fileId, options = {} } = req.body;
    const { language = 'eng' } = options;
    
    if (!fileId) {
      return res.status(400).json({
        success: false,
        error: 'No file ID provided'
      });
    }

    const filePath = await getFilePath(fileId);
    const pdfBuffer = await fs.readFile(filePath);
    const pdfDoc = await PDFDocument.load(pdfBuffer);
    
    const pageCount = pdfDoc.getPageCount();
    
    // In production, this would:
    // 1. Extract images from each PDF page
    // 2. Run OCR on each image
    // 3. Add invisible text layer to PDF
    // 4. Return searchable PDF
    
    // For now, return the original PDF with metadata
    const searchablePdfBytes = await pdfDoc.save();
    
    const processedDir = 'processed';
    await fs.mkdir(processedDir, { recursive: true });
    
    const filename = `searchable-${Date.now()}.pdf`;
    const outputPath = path.join(processedDir, filename);
    await fs.writeFile(outputPath, searchablePdfBytes);

    res.json({
      success: true,
      downloadUrl: `/downloads/${filename}`,
      filename,
      pageCount,
      message: 'PDF made searchable successfully',
      note: 'This is a simulation - implement proper OCR text layer addition for production'
    });
  } catch (error) {
    console.error('Make searchable error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to make PDF searchable'
    });
  }
});

// Get OCR languages support
router.get('/languages', (req, res) => {
  const supportedLanguages = [
    { code: 'eng', name: 'English' },
    { code: 'spa', name: 'Spanish' },
    { code: 'fra', name: 'French' },
    { code: 'deu', name: 'German' },
    { code: 'ita', name: 'Italian' },
    { code: 'por', name: 'Portuguese' },
    { code: 'rus', name: 'Russian' },
    { code: 'chi_sim', name: 'Chinese (Simplified)' },
    { code: 'chi_tra', name: 'Chinese (Traditional)' },
    { code: 'jpn', name: 'Japanese' },
    { code: 'kor', name: 'Korean' },
    { code: 'ara', name: 'Arabic' },
    { code: 'hin', name: 'Hindi' }
  ];

  res.json({
    success: true,
    languages: supportedLanguages,
    message: 'Supported OCR languages retrieved successfully'
  });
});

module.exports = router;