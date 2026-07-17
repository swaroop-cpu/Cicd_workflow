import express from 'express';
import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import path from 'path';
import upload from '../middleware/upload.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Configure Cloudinary if credentials are set
const isCloudinaryConfigured = () => {
  return (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );
};

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  console.log('Cloudinary Configured Successfully');
} else {
  console.log('Cloudinary credentials missing. Defaulting to local uploads storage.');
}

// @desc    Upload file (Video or Image)
// @route   POST /api/upload
// @access  Private/Admin
router.post(
  '/',
  protect,
  authorize('admin'),
  upload.single('file'),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: 'Please upload a file' });
      }

      const localFilePath = req.file.path;
      
      // Determine file type (image or video)
      const ext = path.extname(req.file.originalname).toLowerCase();
      const isVideo = ['.mp4', '.mkv', '.mov'].includes(ext);

      if (isCloudinaryConfigured()) {
        const uploadOptions = {
          resource_type: isVideo ? 'video' : 'image',
          folder: 'skillforge_academy',
        };

        // Upload to Cloudinary
        const result = await cloudinary.uploader.upload(localFilePath, uploadOptions);
        
        // Remove file from local temp storage
        fs.unlinkSync(localFilePath);

        return res.status(200).json({
          success: true,
          url: result.secure_url,
          cloudinaryId: result.public_id,
          message: 'File uploaded to Cloudinary successfully',
        });
      } else {
        // Serve locally
        const serverUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
        return res.status(200).json({
          success: true,
          url: serverUrl,
          message: 'File stored locally on the server',
        });
      }
    } catch (error) {
      console.error('Upload Error:', error);
      // Clean up file if error occurs
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      res.status(500).json({ success: false, message: error.message });
    }
  }
);

export default router;
