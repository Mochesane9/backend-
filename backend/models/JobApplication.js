// JobApplication model for student job applications
class JobApplication {
  constructor(data) {
    this.studentId = data.studentId;
    this.jobId = data.jobId;
    this.companyId = data.companyId;
    this.status = data.status || 'pending'; // 'pending', 'reviewed', 'accepted', 'rejected'
    this.applicationDate = data.applicationDate || new Date();
    this.coverLetter = data.coverLetter || '';
  }
}

module.exports = JobApplication;