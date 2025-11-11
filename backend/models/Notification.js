// Notification model for system notifications
class Notification {
  constructor(data) {
    this.userId = data.userId;
    this.userType = data.userType; // 'student', 'institute', 'company'
    this.title = data.title;
    this.message = data.message;
    this.type = data.type; // 'job_match', 'admission', 'application_update'
    this.isRead = data.isRead || false;
    this.createdAt = data.createdAt || new Date();
  }
}

module.exports = Notification;