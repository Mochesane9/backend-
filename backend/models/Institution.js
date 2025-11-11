// Institution model for higher learning institutions
class Institution {
  constructor(data) {
    this.name = data.name;
    this.email = data.email;
    this.phone = data.phone;
    this.address = data.address;
    this.description = data.description;
    this.logo = data.logo || '';
    this.isActive = data.isActive || true;
    this.createdAt = data.createdAt || new Date();
  }
}

module.exports = Institution;