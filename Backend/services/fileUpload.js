const cloudinary = require('../config/cloudinary');

// Direct function to upload to Cloudinary - used by image routes
const uploadToCloudinary = (buffer, options = {}) => {
  return new Promise((resolve, reject) => {
    // Clean options and add current timestamp
    const { timestamp, ...cleanOptions } = options;
    
    const uploadOptions = {
      resource_type: 'image',
      folder: cleanOptions.folder || 'message_hut/images',
      public_id: cleanOptions.public_id,
      transformation: cleanOptions.transformation || [
        { width: 1000, height: 1000, crop: 'limit' },
        { quality: 'auto' }
      ],
      // Force fresh timestamp to avoid stale request errors
      timestamp: Math.floor(Date.now() / 1000),
      ...cleanOptions
    };
    
    const stream = cloudinary.uploader.upload_stream(
      uploadOptions,
      (error, result) => {
        if (error) {
          console.error('Cloudinary upload error:', error);
          reject(error);
        } else {
          console.log('Cloudinary upload successful:', result.secure_url);
          resolve(result);
        }
      }
    );
    stream.end(buffer);
  });
};

class FileUploadService {
  // Upload image to Cloudinary
  static async uploadImage(file) {
    try {
      return await uploadToCloudinary(file.buffer, {
        folder: 'message_hut/images',
        transformation: [
          { width: 1000, height: 1000, crop: 'limit' },
          { quality: 'auto' }
        ]
      });
    } catch (error) {
      throw new Error('Image upload failed: ' + error.message);
    }
  }

  // Upload video to Cloudinary
  static async uploadVideo(file) {
    try {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            resource_type: 'video',
            folder: 'message_hut/videos',
            transformation: [
              { width: 1280, height: 720, crop: 'limit' },
              { quality: 'auto' }
            ]
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        stream.end(file.buffer);
      });
    } catch (error) {
      throw new Error('Video upload failed: ' + error.message);
    }
  }

  // Delete file from Cloudinary
  static async deleteFile(publicId, resourceType = 'image') {
    try {
      const result = await cloudinary.uploader.destroy(publicId, {
        resource_type: resourceType
      });
      return result;
    } catch (error) {
      throw new Error('File deletion failed: ' + error.message);
    }
  }

  // Get file info
  static getFileType(mimetype) {
    if (mimetype.startsWith('image/')) return 'image';
    if (mimetype.startsWith('video/')) return 'video';
    return 'unknown';
  }
}

module.exports = { 
  FileUploadService, 
  uploadToCloudinary 
};
