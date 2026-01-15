# FREE CLOUD STORAGE SETUP GUIDE FOR MESSAGE HUT

## 🆓 100% FREE CLOUDINARY SETUP

### Step 1: Create FREE Cloudinary Account
1. Go to https://cloudinary.com
2. Click "Sign Up for Free" 
3. Fill in your details (use your college email)
4. Verify your email

### Step 2: Get Your FREE Credentials
1. Login to Cloudinary dashboard
2. You'll see your account details:
   - Cloud Name: (something like "dxxxxxxxx")
   - API Key: (numbers like "123456789012345")
   - API Secret: (letters+numbers like "abcdefghijklmnop")

### Step 3: Update Your .env File
Replace the placeholder values in Backend/.env:
```
CLOUDINARY_CLOUD_NAME=your_actual_cloud_name
CLOUDINARY_API_KEY=your_actual_api_key  
CLOUDINARY_API_SECRET=your_actual_api_secret
```

### Step 4: Start Your Project
```bash
cd Backend
npm start
```

## 🎯 WHAT YOU GET FOR FREE:

✅ **25 GB Storage** (can store 5,000-10,000 images)
✅ **25 GB Bandwidth** per month
✅ **25,000 Transformations** (auto-resize, compress)
✅ **500 Video Credits** per month
✅ **CDN Delivery** (fast worldwide)
✅ **No Time Limit** - free forever
✅ **No Credit Card Required**

## 📁 NEW API ENDPOINTS AVAILABLE:

### 📸 Upload Images/Videos in Messages:
```
POST /api/messages/upload
- Form data with 'file' field
- Supports: JPG, PNG, GIF, MP4, MOV, AVI
- Max size: 50MB
```

### 👤 Upload Profile Pictures:
```
POST /api/users/{username}/profile-picture
- Form data with 'profilePic' field
- Images only
```

### 🎨 Upload Cover Pictures:
```
POST /api/users/{username}/cover-picture
- Form data with 'coverPic' field
- Images only
```

## 🔧 HOW TO TEST:

1. Start backend: `npm start`
2. Open messages.html in browser
3. Try uploading images/videos in messages
4. Files automatically upload to Cloudinary (FREE)
5. URLs stored in your MySQL database

## 💡 BENEFITS:

- **No Storage Limits on Your Server**
- **Fast Global Delivery**
- **Automatic Image Optimization**
- **Video Compression**
- **Professional URLs**
- **Backup & Security**

## 🚀 READY TO USE:

Your project now supports:
- ✅ Text messages (existing)
- ✅ Image messages (new)
- ✅ Video messages (new)
- ✅ Profile pictures (new)
- ✅ Cover pictures (new)

All files stored on FREE Cloudinary cloud!

## ⚠️ IMPORTANT:

1. Keep your .env file secret (never share API keys)
2. The free tier is more than enough for college projects
3. Files are backed up automatically
4. No expiry date on free account

## 📱 FRONTEND ALREADY UPDATED:

Your messages.html already has:
- File upload buttons
- Preview functionality  
- Progress indicators
- Error handling

Just update your .env and start the server!
