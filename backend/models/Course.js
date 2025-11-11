// Course model for institution courses
class Course {
  constructor(data) {
    this.name = data.name;
    this.institutionId = data.institutionId;
    this.faculty = data.faculty;
    this.duration = data.duration;
    this.requirements = data.requirements || [];
    this.description = data.description;
    this.isActive = data.isActive || true;
    this.createdAt = data.createdAt || new Date();
  }
}

module.exports = Course;