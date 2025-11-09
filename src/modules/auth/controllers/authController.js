const authRepository = require('../repositories/authRepository');
const jwtUtils = require('../../../utils/jwtUtils');

class AuthController {
  async register(req, res) {
    try {
      const { email, password, firstName, lastName, role, phoneNumber, specialization } = req.body;

      const existingUser = await authRepository.findUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'User with this email already exists'
        });
      }

      const userData = {
        email,
        password,
        firstName,
        lastName,
        role: role || 'patient',
        phoneNumber,
        specialization
      };

      const user = await authRepository.createUser(userData);

      const accessToken = jwtUtils.generateAccessToken({
        id: user._id,
        email: user.email,
        role: user.role
      });

      const refreshToken = jwtUtils.generateRefreshToken({
        email: user.email,
        role: user.role
      });

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: { user, accessToken, refreshToken }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error registering user',
        error: error.message
      });
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;

      const user = await authRepository.findUserByEmail(email);
      if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }

      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }

      const accessToken = jwtUtils.generateAccessToken({
        id: user._id,
        email: user.email,
        role: user.role
      });

      const refreshToken = jwtUtils.generateRefreshToken({
        email: user.email,
        role: user.role
      });

      const userResponse = user.toJSON();

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: { user: userResponse, accessToken, refreshToken }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error logging in',
        error: error.message
      });
    }
  }

  async refresh(req, res) {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        return res.status(400).json({ success: false, message: 'Refresh token required' });
      }

      const newAccessToken = jwtUtils.refreshAccessToken(refreshToken);
      res.status(200).json({
        success: true,
        message: 'Access token refreshed successfully',
        data: { accessToken: newAccessToken }
      });
    } catch (error) {
      res.status(401).json({
        success: false,
        message: 'Invalid or expired refresh token',
        error: error.message
      });
    }
  }

  async getProfile(req, res) {
    try {
      const user = await authRepository.findUserById(req.user.id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      res.status(200).json({
        success: true,
        data: { user }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching profile',
        error: error.message
      });
    }
  }

  async updateProfile(req, res) {
    try {
      const { firstName, lastName, phoneNumber, specialization } = req.body;

      const updateData = {};
      if (firstName) updateData.firstName = firstName;
      if (lastName) updateData.lastName = lastName;
      if (phoneNumber) updateData.phoneNumber = phoneNumber;
      if (specialization) updateData.specialization = specialization;

      const user = await authRepository.updateUser(req.user.id, updateData);

      res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: { user }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error updating profile',
        error: error.message
      });
    }
  }

  async getAllUsers(req, res) {
    try {
      const { role } = req.query;
      let users;

      if (role) {
        users = await authRepository.getUsersByRole(role);
      } else {
        users = await authRepository.findAllUsers();
      }

      res.status(200).json({
        success: true,
        data: { users, count: users.length }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching users',
        error: error.message
      });
    }
  }
}

module.exports = new AuthController();
