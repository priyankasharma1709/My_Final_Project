const { DataTypes } = require('sequelize');
const { sequelize } = require('./index');

const Message = sequelize.define('Message', {
  fromUserId: { type: DataTypes.INTEGER, allowNull: true }, // Made nullable for backward compatibility
  toUserId: { type: DataTypes.INTEGER, allowNull: true },   // Made nullable for backward compatibility
  fromUser: { type: DataTypes.STRING, allowNull: false }, // Keep for backward compatibility
  toUser: { type: DataTypes.STRING, allowNull: false },   // Keep for backward compatibility
  content: { type: DataTypes.TEXT },
  image: { type: DataTypes.STRING },
  video: { type: DataTypes.STRING },
  fileType: { type: DataTypes.ENUM('text', 'image', 'video'), defaultValue: 'text' },
  fileName: { type: DataTypes.STRING },
  fileSize: { type: DataTypes.INTEGER },
  timestamp: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
});

module.exports = Message;
