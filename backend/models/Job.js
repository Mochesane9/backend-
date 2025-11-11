// Job model for company job postings
class Job {
  constructor(data) {
    this.companyId = data.companyId;
    this.title = data.title;
    this.description = data.description;
    this.requirements = data.requirements || [];
    this.qualifications = data.qualifications || [];
    this.deadline = data.deadline;
    this.isActive = data.isActive || true;
    this.createdAt = data.createdAt || new Date();
  }
}

module.exports = Job;