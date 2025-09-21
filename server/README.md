# PDF Tools Backend API

A comprehensive Node.js backend for PDF2Word.dev - Professional PDF processing tools.

## Features

- **File Upload & Management**: Secure file upload with validation and cleanup
- **PDF Conversion**: Convert images, Word, Excel, PowerPoint, and text files to PDF
- **PDF Manipulation**: Merge, split, compress PDF files
- **PDF Security**: Add/remove password protection
- **OCR Processing**: Extract text from PDFs and images
- **Rate Limiting**: Prevent abuse with configurable rate limits
- **File Cleanup**: Automatic cleanup of temporary files

## API Endpoints

### Health Check
- `GET /api/health` - Basic health check
- `GET /api/health/detailed` - Detailed system information

### File Upload
- `POST /api/upload/single` - Upload single file
- `POST /api/upload/multiple` - Upload multiple files
- `GET /api/upload/info/:fileId` - Get file information
- `DELETE /api/upload/:fileId` - Delete uploaded file

### PDF Operations
- `POST /api/pdf/merge` - Merge multiple PDFs
- `POST /api/pdf/split` - Split PDF into multiple files
- `POST /api/pdf/compress` - Compress PDF file
- `POST /api/pdf/add-password` - Add password protection
- `POST /api/pdf/remove-password` - Remove password protection
- `GET /api/pdf/info/:fileId` - Get PDF information

### File Conversion
- `POST /api/convert/image-to-pdf` - Convert images to PDF
- `POST /api/convert/pdf-to-images` - Convert PDF to images
- `POST /api/convert/word-to-pdf` - Convert Word documents to PDF
- `POST /api/convert/excel-to-pdf` - Convert Excel files to PDF
- `POST /api/convert/text-to-pdf` - Convert text files to PDF

### OCR Processing
- `POST /api/ocr/extract-text` - Extract text from PDF
- `POST /api/ocr/image-ocr` - Perform OCR on images
- `POST /api/ocr/make-searchable` - Make PDF searchable
- `GET /api/ocr/languages` - Get supported OCR languages

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp .env.example .env
```

3. Configure environment variables in `.env`

4. Start the server:
```bash
# Development
npm run dev

# Production
npm start
```

## Environment Variables

- `PORT` - Server port (default: 3001)
- `NODE_ENV` - Environment (development/production)
- `CORS_ORIGINS` - Allowed CORS origins
- `MAX_FILE_SIZE` - Maximum file size in bytes
- `MAX_FILES` - Maximum number of files per upload
- `JWT_SECRET` - JWT secret key
- `RATE_LIMIT_POINTS` - Rate limit points per duration
- `RATE_LIMIT_DURATION` - Rate limit duration in seconds

## File Structure

```
server/
├── index.js              # Main server file
├── routes/
│   ├── health.js         # Health check endpoints
│   ├── upload.js         # File upload endpoints
│   ├── convert.js        # File conversion endpoints
│   ├── pdf.js           # PDF manipulation endpoints
│   └── ocr.js           # OCR processing endpoints
├── middleware/
│   └── auth.js          # Authentication & validation
├── utils/
│   └── fileUtils.js     # File utility functions
├── uploads/             # Temporary upload directory
├── processed/           # Processed files directory
└── temp/               # Temporary processing directory
```

## Security Features

- **Rate Limiting**: Prevents API abuse
- **File Validation**: Validates file types and sizes
- **CORS Protection**: Configurable CORS origins
- **Helmet**: Security headers
- **Input Validation**: Request validation middleware
- **File Cleanup**: Automatic cleanup of old files

## Production Deployment

1. Set `NODE_ENV=production`
2. Configure proper CORS origins
3. Set up reverse proxy (nginx)
4. Configure SSL/TLS
5. Set up monitoring and logging
6. Configure file storage (AWS S3, etc.)

## Development

```bash
# Install dependencies
npm install

# Start development server with auto-reload
npm run dev

# Run tests
npm test

# Lint code
npm run lint

# Format code
npm run format
```

## API Response Format

All API responses follow this format:

```json
{
  "success": true|false,
  "data": {...},
  "message": "Success message",
  "error": "Error message (if success is false)"
}
```

## Error Handling

The API includes comprehensive error handling:
- File validation errors
- Processing errors
- Rate limiting errors
- Authentication errors
- Server errors

## File Limits

- Maximum file size: 50MB
- Maximum files per upload: 10
- Supported formats: PDF, images, Word, Excel, PowerPoint, text
- File retention: 1 hour (configurable)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details.