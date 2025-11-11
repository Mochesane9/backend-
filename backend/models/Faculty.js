// Faculty model for institution faculties
class Faculty {
  constructor(data) {
    this.name = data.name;
    this.institutionId = data.institutionId;
    this.description = data.description || '';
    this.isActive = data.isActive || true;
    this.createdAt = data.createdAt || new Date();
  }
}

module.exports = Faculty;