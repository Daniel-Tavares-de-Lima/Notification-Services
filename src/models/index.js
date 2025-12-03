// src/models/index.js
const Notification = require('./Notification');
const User = require('./User');

// Relacionamentos
Notification.belongsTo(User, {
  foreignKey: 'recipient_id',
  as: 'recipient'
});

module.exports = {
  Notification,
  User
};//