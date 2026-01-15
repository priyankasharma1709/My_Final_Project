const { DataTypes } = require('sequelize');
const { sequelize } = require('./index');

const User = sequelize.define('User', {
  username: { type: DataTypes.STRING, unique: true, allowNull: false },
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  password: { type: DataTypes.STRING, allowNull: false },
  firstName: { type: DataTypes.STRING },
  lastName: { type: DataTypes.STRING },
  phone: { type: DataTypes.STRING },
  bio: { type: DataTypes.TEXT, defaultValue: null },
  profilePic: { type: DataTypes.STRING },
  coverPic: { type: DataTypes.STRING },
  // Additional profile fields
  school: { type: DataTypes.STRING },
  college: { type: DataTypes.STRING },
  dob: { type: DataTypes.DATEONLY }, // DATEONLY for date without time
  marital: { type: DataTypes.STRING },
  sex: { type: DataTypes.STRING },
  languages: { type: DataTypes.TEXT },
  nationality: { type: DataTypes.STRING },
  hobbies: { type: DataTypes.TEXT },
});

module.exports = User;
