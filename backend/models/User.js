// User model for all user types
class User {
  constructor(data) {
    this.email = data.email;
    this.password = data.password;
    this.userType = data.userType; // 'admin', 'institute', 'student', 'company'
    this.isVerified = data.isVerified || false;
    this.createdAt = data.createdAt || new Date();
  }
}

module.exports = User;