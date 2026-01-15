const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'dnfynxnek',
  api_key: process.env.CLOUDINARY_API_KEY || '239889499438213',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'DYOQF16bL4JX0BkgjaDtMbV6tC0',
  secure: true
});

// Ultra-simple upload function to bypass timestamp issues completely
const uploadToCloudinaryRobust = async (fileBuffer, options = {}) => {
  try {
    console.log('📤 Attempting ultra-simple Cloudinary upload...');
    
    // Convert buffer to base64 - this method doesn't use timestamps
    const base64Data = fileBuffer.toString('base64');
    const dataURI = `data:image/jpeg;base64,${base64Data}`;
    
    // Ultra-minimal upload options
    const uploadOptions = {
      resource_type: 'image',
      folder: options.folder || 'uploads',
      quality: 'auto'
    };
    
    console.log('🔄 Uploading to folder:', uploadOptions.folder);
    
    const result = await cloudinary.uploader.upload(dataURI, uploadOptions);
    
    console.log('✅ Cloudinary upload successful:', result.secure_url);
    return result;
    
  } catch (error) {
    console.error('❌ Cloudinary upload failed:', error.message);
    
    // If that fails, try the most basic stream upload
    try {
      console.log('📤 Trying stream upload as fallback...');
      
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Stream upload timeout'));
        }, 15000);
        
        cloudinary.uploader.upload_stream(
          { 
            resource_type: 'image',
            folder: 'basic_uploads'
          },
          (error, result) => {
            clearTimeout(timeout);
            if (error) {
              console.error('❌ Stream upload also failed:', error.message);
              reject(error);
            } else {
              console.log('✅ Stream upload successful:', result.secure_url);
              resolve(result);
            }
          }
        ).end(fileBuffer);
      });
      
    } catch (streamError) {
      console.error('❌ Both upload methods failed');
      throw new Error(`All Cloudinary upload methods failed: ${error.message}`);
    }
  }
};

// Legacy function name for backward compatibility
const uploadWithTimestampCorrection = uploadToCloudinaryRobust;

module.exports = { 
  cloudinary, 
  uploadWithTimestampCorrection,
  uploadToCloudinaryRobust
};
