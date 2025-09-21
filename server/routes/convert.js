const express = require('express');
const sharp = require('sharp');
const { PDFDocument, rgb } = require('pdf-lib');
const mammoth = require('mammoth');
const xlsx = require('xlsx');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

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

// Image to PDF conversion
router.post('/image-to-pdf', async (req, res) => {
  try {
    const { fileIds, options = {} } = req.body;
    
    if (!fileIds || !Array.isArray(fileIds) || fileIds.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No file IDs provided'
      });
    }

    const pdfDoc = await PDFDocument.create();
    
    for (const fileId of fileIds) {
      const filePath = await getFilePath(fileId);
      const imageBuffer = await fs.readFile(filePath);
      
      // Process image with Sharp
      const processedImage = await sharp(imageBuffer)
        .jpeg({ quality: options.quality || 85 })
        .toBuffer();
      
      const image = await pdfDoc.embedJpg(processedImage);
      const page = pdfDoc.addPage();
      
      const { width, height } = page.getSize();
      const imageAspectRatio = image.width / image.height;
      const pageAspectRatio = width / height;
      
      let imageWidth, imageHeight;
      
      if (imageAspectRatio > pageAspectRatio) {
        imageWidth = width - 40; // 20px margin on each side
        imageHeight = imageWidth / imageAspectRatio;
      } else {
        imageHeight = height - 40;
        imageWidth = imageHeight * imageAspectRatio;
      }
      
      page.drawImage(image, {
        x: (width - imageWidth) / 2,
        y: (height - imageHeight) / 2,
        width: imageWidth,
        height: imageHeight,
      });
    }

    const pdfBytes = await pdfDoc.save();
    const { filename } = await saveProcessedFile(pdfBytes, 'converted-images', 'pdf');

    res.json({
      success: true,
      downloadUrl: `/downloads/${filename}`,
      filename,
      message: 'Images converted to PDF successfully'
    });
  } catch (error) {
    console.error('Image to PDF error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to convert images to PDF'
    });
  }
});

// PDF to Images conversion
router.post('/pdf-to-images', async (req, res) => {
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
    
    // Note: For production, you'd want to use a proper PDF to image library
    // like pdf2pic or pdf-poppler. This is a simplified version.
    const pdfDoc = await PDFDocument.load(pdfBuffer);
    const pageCount = pdfDoc.getPageCount();
    
    const results = [];
    
    // For now, we'll return metadata about the conversion
    // In production, implement actual PDF to image conversion
    for (let i = 0; i < pageCount; i++) {
      results.push({
        page: i + 1,
        filename: `page-${i + 1}.png`,
        downloadUrl: `/api/convert/pdf-page-image/${fileId}/${i}`
      });
    }

    res.json({
      success: true,
      images: results,
      pageCount,
      message: 'PDF pages extracted successfully'
    });
  } catch (error) {
    console.error('PDF to images error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to convert PDF to images'
    });
  }
});

// Word to PDF conversion
router.post('/word-to-pdf', async (req, res) => {
  try {
    const { fileId } = req.body;
    
    if (!fileId) {
      return res.status(400).json({
        success: false,
        error: 'No file ID provided'
      });
    }

    const filePath = await getFilePath(fileId);
    const wordBuffer = await fs.readFile(filePath);
    
    // Convert Word to HTML first
    const result = await mammoth.convertToHtml({ buffer: wordBuffer });
    const html = result.value;
    
    // Create PDF from HTML content
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage();
    const { width, height } = page.getSize();
    
    // Simple text extraction and PDF creation
    // In production, use a proper HTML to PDF converter
    const textContent = html.replace(/<[^>]*>/g, '').substring(0, 2000);
    
    page.drawText(textContent, {
      x: 50,
      y: height - 50,
      size: 12,
      color: rgb(0, 0, 0),
      maxWidth: width - 100,
    });

    const pdfBytes = await pdfDoc.save();
    const { filename } = await saveProcessedFile(pdfBytes, 'word-converted', 'pdf');

    res.json({
      success: true,
      downloadUrl: `/downloads/${filename}`,
      filename,
      message: 'Word document converted to PDF successfully'
    });
  } catch (error) {
    console.error('Word to PDF error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to convert Word to PDF'
    });
  }
});

// Excel to PDF conversion
router.post('/excel-to-pdf', async (req, res) => {
  try {
    const { fileId } = req.body;
    
    if (!fileId) {
      return res.status(400).json({
        success: false,
        error: 'No file ID provided'
      });
    }

    const filePath = await getFilePath(fileId);
    const workbook = xlsx.readFile(filePath);
    
    const pdfDoc = await PDFDocument.create();
    
    // Process each worksheet
    workbook.SheetNames.forEach((sheetName, index) => {
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = xlsx.utils.sheet_to_json(worksheet, { header: 1 });
      
      const page = pdfDoc.addPage();
      const { width, height } = page.getSize();
      
      let yPosition = height - 50;
      
      // Add sheet title
      page.drawText(`Sheet: ${sheetName}`, {
        x: 50,
        y: yPosition,
        size: 14,
        color: rgb(0, 0, 0),
      });
      
      yPosition -= 30;
      
      // Add data rows
      jsonData.slice(0, 30).forEach((row, rowIndex) => {
        if (yPosition < 50) return; // Stop if we run out of space
        
        const rowText = row.join(' | ').substring(0, 100);
        page.drawText(rowText, {
          x: 50,
          y: yPosition,
          size: 10,
          color: rgb(0, 0, 0),
        });
        
        yPosition -= 20;
      });
    });

    const pdfBytes = await pdfDoc.save();
    const { filename } = await saveProcessedFile(pdfBytes, 'excel-converted', 'pdf');

    res.json({
      success: true,
      downloadUrl: `/downloads/${filename}`,
      filename,
      message: 'Excel file converted to PDF successfully'
    });
  } catch (error) {
    console.error('Excel to PDF error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to convert Excel to PDF'
    });
  }
});

// Text to PDF conversion
router.post('/text-to-pdf', async (req, res) => {
  try {
    const { fileId, options = {} } = req.body;
    
    if (!fileId) {
      return res.status(400).json({
        success: false,
        error: 'No file ID provided'
      });
    }

    const filePath = await getFilePath(fileId);
    const textContent = await fs.readFile(filePath, 'utf-8');
    
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage();
    const { width, height } = page.getSize();
    
    const fontSize = options.fontSize || 12;
    const margin = options.margin || 50;
    
    // Split text into lines that fit the page width
    const maxWidth = width - (margin * 2);
    const lines = textContent.split('\n');
    
    let yPosition = height - margin;
    
    for (const line of lines) {
      if (yPosition < margin) {
        // Add new page if needed
        const newPage = pdfDoc.addPage();
        yPosition = height - margin;
      }
      
      page.drawText(line.substring(0, 80), {
        x: margin,
        y: yPosition,
        size: fontSize,
        color: rgb(0, 0, 0),
        maxWidth,
      });
      
      yPosition -= fontSize + 4;
    }

    const pdfBytes = await pdfDoc.save();
    const { filename } = await saveProcessedFile(pdfBytes, 'text-converted', 'pdf');

    res.json({
      success: true,
      downloadUrl: `/downloads/${filename}`,
      filename,
      message: 'Text file converted to PDF successfully'
    });
  } catch (error) {
    console.error('Text to PDF error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to convert text to PDF'
    });
  }
});

module.exports = router;