// Transcript model for student academic records
class Transcript {
  constructor(data) {
    this.studentId = data.studentId;
    this.institutionId = data.institutionId;
    this.courseCompleted = data.courseCompleted;
    this.grades = data.grades || {};
    this.certificates = data.certificates || [];
    this.uploadDate = data.uploadDate || new Date();
    this.isVerified = data.isVerified || false;
  }
}

module.exports = Transcript;