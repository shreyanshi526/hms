const jwt = require('jsonwebtoken');

class JWTUtils {
  generateAccessToken(payload) {
    console.log('Generating access token for payload:', payload);
    return jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );
  }

  generateRefreshToken(payload) {
    const refreshPayload = {
      email: payload.email,
      role: payload.role
    };

    return jwt.sign(
      refreshPayload,
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
    );
  }

  verifyToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      const isExpired = error.name === 'TokenExpiredError';
      if (isExpired) {
        const err = new Error('Access token expired');
        err.statusCode = 426; // Client should refresh
        throw err;
      }
      throw new Error('Invalid token');
    }
  }

  verifyRefreshToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    } catch (error) {
      console.log('Refresh token error:', error);
      throw new Error('Invalid or expired refresh token');
    }
  }

  refreshAccessToken(refreshToken) {
    try {
      const decoded = this.verifyRefreshToken(refreshToken);
      // generate a new access token
      return this.generateAccessToken(decoded);
    } catch (error) {
      throw new Error(error.message);
    }
  }

  decodeToken(token) {
    return jwt.decode(token);
  }
}

module.exports = new JWTUtils();
