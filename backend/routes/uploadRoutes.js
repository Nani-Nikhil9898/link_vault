const express = require('express');
const multer = require('multer');
const router = express.Router();
const { optionalAuth, requireAuth } = require('../middleware/auth');

const {
  upload: uploadContent,
  getContent,
  downloadFile,
  deleteContent,
  getUserUploads,
} = require('../controllers/uploadController');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB limit
  },
});

// --- API Routes ---

// Upload text or file (Optional Auth: captures ID if logged in)
router.post('/upload', optionalAuth, upload.single('file'), uploadContent);

// Get content metadata + text (Optional Auth: Checks ownership)
router.get('/content/:id', optionalAuth, getContent);

// Download file (Public if you have the link)
router.get('/content/:id/download', downloadFile);

// Delete content (Strict Auth: Owner only)
router.delete('/content/:id', requireAuth, deleteContent);

// Get User History (Strict Auth: User only)
router.get('/my-uploads', requireAuth, getUserUploads);

module.exports = router;