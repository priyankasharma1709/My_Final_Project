const { DataTypes } = require('sequelize');
const { sequelize } = require('./index');

const Friend = sequelize.define('Friend', {
  userId: { type: DataTypes.INTEGER, allowNull: false },
  friendId: { type: DataTypes.INTEGER, allowNull: false },
  status: { type: DataTypes.STRING, defaultValue: 'pending' }, // 'pending', 'accepted'
});

module.exports = Friend;
