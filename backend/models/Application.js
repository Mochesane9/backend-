// Application model for student course applications
class Application {
  constructor(data) {
    this.studentId = data.studentId;
    this.courseId = data.courseId;
    this.institutionId = data.institutionId;
    this.status = data.status || 'pending'; // 'pending', 'admitted', 'rejected'
    this.applicationDate = data.applicationDate || new Date();
    this.documents = data.documents || [];
  }
}

module.exports = Application;