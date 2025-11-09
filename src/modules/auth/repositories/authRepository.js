const User = require('../models/User');

class AuthRepository {
  async createUser(userData) {
    const user = new User(userData);
    return await user.save();
  }

  async findUserByEmail(email) {
    return await User.findOne({ email, isActive: true });
  }

  async findUserById(id) {
    return await User.findById(id).select('-password');
  }

  async findAllUsers(filter = {}) {
    return await User.find({ ...filter, isActive: true }).select('-password');
  }

  async updateUser(id, updateData) {
    return await User.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');
  }

  async deleteUser(id) {
    return await User.findByIdAndUpdate(
      id,
      { $set: { isActive: false } },
      { new: true }
    );
  }

  async getUsersByRole(role) {
    return await User.find({ role, isActive: true }).select('-password');
  }
}

module.exports = new AuthRepository();
