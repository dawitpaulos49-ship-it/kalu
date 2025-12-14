import express from 'express';
import multer from 'multer';
import { authenticate } from '../middleware/auth.middleware.js';
import { parseFileContent } from '../utils/fileParser.js';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow only text files
    if (file.mimetype === 'text/plain' || 
        file.mimetype === 'text/csv' || 
        file.mimetype === 'application/vnd.ms-excel' ||
        file.originalname.endsWith('.csv') ||
        file.originalname.endsWith('.tsv') ||
        file.originalname.endsWith('.txt')) {
      cb(null, true);
    } else {
      cb(new Error('Only text files are allowed!'));
    }
  }
});

// Parse uploaded file
router.post('/parse-file', authenticate, upload.single('planFile'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: { message: 'No file uploaded', status: 400 } });
    }

    // Convert buffer to string
    const content = req.file.buffer.toString('utf8');
    
    // Parse the content
    const days = parseFileContent(content);
    
    res.json({ 
      message: 'File parsed successfully', 
      days,
      count: days.length
    });
  } catch (error) {
    console.error('File parsing error:', error);
    res.status(500).json({ error: { message: 'Failed to parse file', status: 500 } });
  }
});

export default router;