# 24/7 Message Hut 🏠💬

A comprehensive full-stack social messaging platform that allows users to connect, chat, and share media in real-time. Built with modern web technologies and featuring a beautiful, responsive user interface.

## 🚀 Features

### 🔐 Authentication & User Management
- **User Registration & Login**: Secure authentication with JWT tokens
- **Profile Management**: Complete user profiles with personal information
- **Profile Pictures & Cover Photos**: Cloudinary-powered image uploads
- **Privacy Settings**: Profile locking and blocking functionality

### 👥 Social Networking
- **Friend System**: Send, accept, and manage friend requests
- **Friend Discovery**: Search and browse user profiles
- **Advanced Search**: Find friends by name or username
- **Profile Viewing**: Detailed friend profiles with comprehensive information

### 💬 Messaging System
- **Real-time Messaging**: Instant private messaging between friends
- **Group Chats**: Create and manage group conversations
- **Media Sharing**: Send images and videos in chats
- **Message History**: Persistent message storage and retrieval
- **Unread Message Counters**: Track new messages across conversations

### 📹 Video Communication
- **Video Calls**: Peer-to-peer video calling with WebRTC
- **Beauty Filters**: Real-time video filters and effects
- **Camera Controls**: Mute, video toggle, and camera switching
- **Call Management**: Accept, decline, and end calls

### 🎨 User Experience
- **Responsive Design**: Mobile-first, works on all devices
- **Modern UI**: Beautiful gradients and smooth animations
- **Dark Mode Support**: Eye-friendly dark theme
- **Search Functionality**: Quick search across friends and messages
- **File Management**: Secure file uploads and storage

## 🛠️ Technology Stack

### Frontend
- **HTML5**: Semantic markup and modern web standards
- **CSS3**: Advanced styling with gradients, animations, and flexbox/grid
- **JavaScript (ES6+)**: Modern JavaScript with async/await, modules
- **WebRTC**: Real-time peer-to-peer communication
- **IndexedDB**: Client-side video storage
- **LocalStorage**: Session management and data persistence

### Backend
- **Node.js**: Server-side JavaScript runtime
- **Express.js**: Fast, unopinionated web framework
- **MySQL**: Relational database management
- **Sequelize**: Modern TypeScript and Node.js ORM
- **JWT**: Secure authentication tokens
- **bcryptjs**: Password hashing and security

### Cloud Services
- **Cloudinary**: Image and video upload/management
- **File Upload**: Multer middleware for handling multipart/form-data

### Security
- **CORS**: Cross-origin resource sharing configuration
- **Password Hashing**: bcrypt for secure password storage
- **JWT Authentication**: Stateless authentication
- **Input Validation**: Server-side validation and sanitization

## 📁 Project Structure

```
24/7 Message Hut/
├── 📂 Backend/                    # Server-side application
│   ├── 📂 config/                 # Configuration files
│   │   ├── cloudinary.js          # Cloudinary setup
│   │   └── cloudinary-new.js      # Updated Cloudinary config
│   ├── 📂 middleware/             # Custom middleware
│   │   ├── auth.js                # JWT authentication
│   │   └── upload.js              # File upload handling
│   ├── 📂 models/                 # Database models
│   │   ├── User.js                # User model
│   │   ├── Message.js             # Message model
│   │   ├── Friend.js              # Friend relationship model
│   │   ├── Post.js                # Post model
│   │   └── index.js               # Database connection
│   ├── 📂 routes/                 # API routes
│   │   ├── auth.js                # Authentication routes
│   │   ├── users.js               # User management
│   │   ├── friends.js             # Friend system
│   │   ├── messages.js            # Messaging system
│   │   ├── posts.js               # Post management
│   │   └── images.js              # Image upload
│   ├── 📂 services/               # Business logic
│   │   └── fileUpload.js          # File upload service
│   ├── index.js                   # Main server file
│   ├── package.json               # Dependencies and scripts
│   ├── test-mysql.js              # Database testing
│   └── test-routes.js             # Route testing
├── 📂 user/                       # User dashboard pages
│   ├── profile.html               # User profile dashboard
│   ├── edit-profile.html          # Profile editing
│   ├── messages.html              # Messaging interface
│   ├── friend-list.html           # Friends management
│   ├── view-friend-profile.html   # Friend profile viewer
│   ├── view-requests.html         # Friend requests
│   └── posts.html                 # Posts management
├── 📂 auth/                       # Authentication pages
│   └── create-account.html        # User registration
├── 📂 pages/                      # Static pages
│   ├── about.html                 # About page
│   ├── contact.html               # Contact information
│   └── search-results.html        # Search results
├── 📂 js/                         # JavaScript modules
│   └── cloudUpload.js             # Cloud upload utilities
├── 📂 Profile pictures/           # Static assets
├── 📂 Sample videos/              # Demo content
├── index.html                     # Landing/login page
├── style.css                      # Main stylesheet
├── script.js                      # Main JavaScript
├── database.sql                   # Database schema
└── local host .session.sql        # Database session
```

## 🗄️ Database Schema

### Users Table
- **id**: Primary key (AUTO_INCREMENT)
- **username**: Unique username (VARCHAR)
- **email**: User email (VARCHAR)
- **password**: Hashed password (VARCHAR)
- **firstName**: First name (VARCHAR)
- **lastName**: Last name (VARCHAR)
- **phone**: Phone number (VARCHAR)
- **profilePic**: Profile picture URL (TEXT)
- **coverPic**: Cover photo URL (TEXT)
- **bio**: User biography (TEXT)
- **school**: School name (VARCHAR)
- **college**: College name (VARCHAR)
- **dob**: Date of birth (DATE)
- **marital**: Marital status (VARCHAR)
- **sex**: Gender (VARCHAR)
- **languages**: Languages spoken (TEXT)
- **nationality**: Nationality (VARCHAR)
- **hobbies**: User hobbies (TEXT)
- **createdAt**: Account creation timestamp
- **updatedAt**: Last update timestamp

### Messages Table
- **id**: Primary key (AUTO_INCREMENT)
- **fromUserId**: Sender user ID (FOREIGN KEY)
- **toUserId**: Receiver user ID (FOREIGN KEY)
- **content**: Message content (TEXT)
- **image**: Image URL (TEXT)
- **video**: Video URL (TEXT)
- **fileType**: File type enumeration (ENUM)
- **fileName**: Original file name (VARCHAR)
- **fileSize**: File size in bytes (INT)
- **isRead**: Read status (BOOLEAN)
- **createdAt**: Message timestamp
- **updatedAt**: Last update timestamp

### Friends Table
- **id**: Primary key (AUTO_INCREMENT)
- **userId**: User ID (FOREIGN KEY)
- **friendId**: Friend user ID (FOREIGN KEY)
- **status**: Friendship status ('pending', 'accepted')
- **createdAt**: Request timestamp
- **updatedAt**: Status update timestamp

## 🚦 Getting Started

### Prerequisites
- **Node.js** (v14 or higher)
- **MySQL** (v8.0 or higher)
- **npm** or **yarn** package manager
- **Cloudinary account** (for image uploads)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd "My Final Project"
   ```

2. **Install backend dependencies**
   ```bash
   cd Backend
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the Backend directory:
   ```env
   # Database Configuration
   DB_NAME=message_hut_db
   DB_USER=your_mysql_username
   DB_PASS=your_mysql_password
   DB_HOST=localhost
   DB_PORT=3306

   # JWT Secret
   JWT_SECRET=your_super_secret_jwt_key

   # Cloudinary Configuration
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```

4. **Set up the database**
   ```bash
   # Create MySQL database
   mysql -u root -p
   CREATE DATABASE message_hut_db;

   # Import database schema
   mysql -u root -p message_hut_db < database.sql

   # Or run the session SQL file
   mysql -u root -p message_hut_db < "local host .session.sql"
   ```

5. **Start the backend server**
   ```bash
   cd Backend
   npm start
   ```
   The server will run on `http://localhost:5000`

6. **Open the frontend**
   - Open `index.html` in a modern web browser
   - Or serve it using a local development server:
   ```bash
   # Using Python
   python -m http.server 8000

   # Using Node.js http-server
   npx http-server -p 8000
   ```

### First Time Setup

1. **Create an account** by clicking "Create Account" on the login page
2. **Fill in your profile** information in the profile settings
3. **Upload a profile picture** and cover photo
4. **Start adding friends** by searching for users
5. **Begin messaging** and exploring the platform

## 📱 Usage Guide

### User Registration & Login
1. Visit the homepage (`index.html`)
2. Create a new account or login with existing credentials
3. Complete your profile information

### Adding Friends
1. Navigate to your profile dashboard
2. Use the search functionality to find users
3. Send friend requests to users you want to connect with
4. Accept incoming friend requests from your profile

### Messaging
1. Go to the Messages page
2. Select a friend from the dropdown
3. Type your message and send
4. Attach images or videos using the media buttons
5. Create group chats with multiple friends

### Video Calls
1. Open a chat with a friend
2. Click the video call button
3. Allow camera and microphone permissions
4. Enjoy real-time video communication with filters

### Profile Management
1. Visit the Edit Profile page
2. Update your personal information
3. Upload new profile pictures
4. Manage privacy settings and blocked users

## 🔧 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### User Management
- `GET /api/users/:username` - Get user profile
- `PUT /api/users/:username` - Update user profile
- `POST /api/users/:username/profile-picture` - Upload profile picture

### Friend System
- `GET /api/friends/:username` - Get user's friends
- `POST /api/friends/request` - Send friend request
- `POST /api/friends/accept` - Accept friend request

### Messaging
- `GET /api/messages/:user1/:user2` - Get messages between users
- `POST /api/messages` - Send new message

### File Upload
- `POST /api/images/upload` - Upload images to Cloudinary
- `GET /api/images/:userId` - Get user's uploaded images

## 🎨 Design Features

### Visual Design
- **Modern Gradient UI**: Beautiful color schemes throughout
- **Responsive Layout**: Optimized for desktop, tablet, and mobile
- **Smooth Animations**: CSS transitions and keyframe animations
- **Typography**: Carefully selected fonts and text hierarchy

### User Experience
- **Intuitive Navigation**: Clear menu structure and breadcrumbs
- **Loading States**: Visual feedback for async operations
- **Error Handling**: User-friendly error messages
- **Accessibility**: Semantic HTML and keyboard navigation

### Interactive Elements
- **Hover Effects**: Engaging button and card interactions
- **Form Validation**: Real-time input validation
- **Modal Windows**: Overlay dialogs for actions
- **Progress Indicators**: Visual feedback for uploads

## 🔒 Security Features

### Authentication Security
- **Password Hashing**: bcrypt with salt rounds
- **JWT Tokens**: Secure, stateless authentication
- **Session Management**: Automatic token expiration

### Data Protection
- **Input Validation**: Server-side validation for all inputs
- **SQL Injection Prevention**: Parameterized queries with Sequelize
- **XSS Protection**: Input sanitization and CSP headers
- **CORS Configuration**: Controlled cross-origin requests

### Privacy Controls
- **Profile Locking**: Users can make profiles private
- **User Blocking**: Block unwanted users
- **Friend Requests**: Controlled friend connections

## 🚀 Performance Optimizations

### Frontend Optimizations
- **Lazy Loading**: Images and content loaded on demand
- **Local Storage**: Client-side caching for better performance
- **Efficient DOM Manipulation**: Minimal reflows and repaints
- **Image Optimization**: Compressed images with Cloudinary

### Backend Optimizations
- **Database Indexing**: Optimized queries with proper indexes
- **Connection Pooling**: Efficient database connections
- **Caching Strategy**: Strategic use of caching
- **File Upload Optimization**: Chunked uploads for large files

## 🧪 Testing

### Backend Testing
```bash
cd Backend
node test-mysql.js    # Test database connection
node test-routes.js   # Test API routes
```

### Manual Testing Checklist
- [ ] User registration and login
- [ ] Profile creation and editing
- [ ] Friend request system
- [ ] Message sending and receiving
- [ ] Image and video uploads
- [ ] Video calling functionality
- [ ] Search and discovery features

## 🐛 Troubleshooting

### Common Issues

**Database Connection Issues**
- Verify MySQL is running
- Check database credentials in `.env`
- Ensure database exists and schema is imported

**Cloudinary Upload Failures**
- Verify Cloudinary credentials
- Check file size limits
- Ensure proper CORS configuration

**Video Call Problems**
- Allow camera/microphone permissions
- Check WebRTC browser compatibility
- Verify HTTPS for production (required for WebRTC)

**Authentication Issues**
- Clear browser localStorage/sessionStorage
- Verify JWT secret configuration
- Check token expiration settings

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow existing code style and conventions
- Add comments for complex logic
- Test new features thoroughly
- Update documentation as needed

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Font Awesome** - Icons and symbols
- **Cloudinary** - Image and video management
- **MySQL** - Database management
- **Express.js** - Web framework
- **WebRTC** - Real-time communication

## 📞 Support

For support, questions, or suggestions:
- Create an issue in the repository
- Contact the development team
- Check the documentation and troubleshooting guide

---

**Built with ❤️ using modern web technologies**

*24/7 Message Hut - Connecting people, one message at a time* 🌟
