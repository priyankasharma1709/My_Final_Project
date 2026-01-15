// Cloud Storage Upload Functions for Message Hut
class CloudUploadService {
    constructor() {
        this.baseURL = 'http://localhost:5000/api'; // Update with your backend URL
        this.useLocalStorage = false; // Using real Cloudinary now!
    }

    // Upload file to cloud storage via backend
    async uploadFile(file, fromUser, toUser, messageText = '') {
        try {
            // If using local storage instead of cloud
            if (this.useLocalStorage) {
                return this.uploadToLocalStorage(file, fromUser, toUser, messageText);
            }

            const formData = new FormData();
            formData.append('file', file);
            formData.append('fromUser', fromUser);
            formData.append('toUser', toUser);
            formData.append('content', messageText);

            const response = await fetch(`${this.baseURL}/messages/upload`, {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                throw new Error(`Upload failed: ${response.statusText}`);
            }

            const result = await response.json();
            return result;
        } catch (error) {
            console.error('Cloud upload error:', error);
            // Fallback to local storage if cloud fails
            return this.uploadToLocalStorage(file, fromUser, toUser, messageText);
        }
    }

    // Local storage fallback (works immediately)
    async uploadToLocalStorage(file, fromUser, toUser, messageText) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = function(event) {
                const fileData = event.target.result;
                const fileType = file.type.startsWith('image/') ? 'image' : 'video';
                
                // Create a local file URL (base64)
                const result = {
                    message: {
                        fromUser,
                        toUser,
                        content: messageText,
                        [fileType]: fileData, // Store as base64 for local storage
                        fileType,
                        fileName: file.name,
                        fileSize: file.size,
                        timestamp: new Date().toISOString()
                    }
                };
                
                console.log('✅ File processed locally:', {
                    type: fileType,
                    size: (file.size / 1024 / 1024).toFixed(2) + 'MB',
                    name: file.name
                });
                
                resolve(result);
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    // Send text message (existing functionality)
    async sendTextMessage(fromUser, toUser, content, image = null) {
        try {
            const response = await fetch(`${this.baseURL}/messages`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    fromUser,
                    toUser,
                    content,
                    image
                })
            });

            if (!response.ok) {
                throw new Error(`Message send failed: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Text message error:', error);
            throw error;
        }
    }

    // Get messages between users
    async getMessages(user1, user2) {
        try {
            const response = await fetch(`${this.baseURL}/messages/${user1}/${user2}`);
            if (!response.ok) {
                throw new Error(`Failed to fetch messages: ${response.statusText}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Get messages error:', error);
            throw error;
        }
    }

    // Upload profile picture
    async uploadProfilePicture(username, file) {
        try {
            const formData = new FormData();
            formData.append('profilePic', file);

            const response = await fetch(`${this.baseURL}/users/${username}/profile-picture`, {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                throw new Error(`Profile picture upload failed: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Profile picture upload error:', error);
            throw error;
        }
    }

    // Upload cover picture
    async uploadCoverPicture(username, file) {
        try {
            const formData = new FormData();
            formData.append('coverPic', file);

            const response = await fetch(`${this.baseURL}/users/${username}/cover-picture`, {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                throw new Error(`Cover picture upload failed: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Cover picture upload error:', error);
            throw error;
        }
    }
}

// Enhanced Message Display Functions
class MessageRenderer {
    static renderMessage(message, currentUser) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${message.fromUser === currentUser ? 'sent' : 'received'}`;

        let content = '';
        
        // Add text content if present
        if (message.content) {
            content += `<p>${message.content}</p>`;
        }

        // Add image if present
        if (message.image) {
            content += `<img src="${message.image}" alt="Image" style="max-width: 300px; max-height: 300px; border-radius: 8px; margin: 5px 0;">`;
        }

        // Add video if present
        if (message.video) {
            content += `
                <video controls style="max-width: 300px; max-height: 300px; border-radius: 8px; margin: 5px 0;">
                    <source src="${message.video}" type="video/mp4">
                    Your browser does not support the video tag.
                </video>
            `;
        }

        // Add file info if present
        if (message.fileName) {
            content += `<small style="display: block; color: #666; margin-top: 5px;">📎 ${message.fileName}</small>`;
        }

        // Add timestamp
        const timestamp = new Date(message.timestamp || message.time).toLocaleTimeString();
        content += `<small style="display: block; color: #999; margin-top: 5px;">${timestamp}</small>`;

        messageDiv.innerHTML = content;
        return messageDiv;
    }

    static displayMessages(messages, currentUser, container) {
        container.innerHTML = '';
        messages.forEach(message => {
            const messageElement = this.renderMessage(message, currentUser);
            container.appendChild(messageElement);
        });
        container.scrollTop = container.scrollHeight;
    }
}

// Initialize cloud upload service
const cloudUploadService = new CloudUploadService();
