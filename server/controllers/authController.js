const crypto = require('crypto');
const { readDB, writeDB, sanitizeString } = require('../data/dbHelper');

// Cryptographic password hashing using native PBKDF2 (SHA-512)
function hashPassword(password, salt) {
  return crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
}

// Generate cryptographic session token
function generateToken() {
  return crypto.randomBytes(32).toString('hex');
}

// Safe user profile without salt or password hash
function formatUserProfile(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role || 'user',
    createdAt: user.createdAt
  };
}

// POST /api/auth/register
exports.register = (req, res) => {
  try {
    const { name, email, phone, password } = req.body || {};

    const cleanName = sanitizeString(name, 100);
    const cleanEmail = sanitizeString(email, 100).toLowerCase();
    const cleanPhone = sanitizeString(phone, 30);
    const rawPassword = typeof password === 'string' ? password : '';

    if (!cleanName || !cleanEmail || !cleanPhone || !rawPassword) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, phone number, and password are required.'
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    // Phone validation (digits check)
    const digitsOnly = cleanPhone.replace(/[^0-9]/g, '');
    if (digitsOnly.length < 7) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid phone number (at least 7 digits).'
      });
    }

    // Password length validation
    if (rawPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }

    const db = readDB();
    db.users = db.users || [];

    // Check if user already exists
    const existingUser = db.users.find(u => 
      (u.email && u.email.toLowerCase() === cleanEmail) ||
      (u.phone && u.phone.replace(/[^0-9]/g, '') === digitsOnly)
    );

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email or phone number already exists.'
      });
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(rawPassword, salt);
    const token = generateToken();

    const newUser = {
      id: 'USR-' + (Math.floor(1000 + Math.random() * 9000)),
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      role: 'user',
      salt,
      passwordHash,
      token,
      tokenExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    writeDB(db);

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully!',
      token,
      user: formatUserProfile(newUser)
    });
  } catch (err) {
    console.error('[Auth Error: register]', err);
    return res.status(500).json({
      success: false,
      message: 'Registration failed due to a server error.'
    });
  }
};

// POST /api/auth/login
exports.login = (req, res) => {
  try {
    const { identifier, password } = req.body || {};
    const cleanIdentifier = sanitizeString(identifier, 100).toLowerCase();
    const rawPassword = typeof password === 'string' ? password : '';

    if (!cleanIdentifier || !rawPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please enter your email or phone number and password.'
      });
    }

    const db = readDB();
    db.users = db.users || [];

    const digitsOnly = cleanIdentifier.replace(/[^0-9]/g, '');

    // Match by email or phone digits
    const user = db.users.find(u => 
      (u.email && u.email.toLowerCase() === cleanIdentifier) ||
      (digitsOnly.length >= 7 && u.phone && u.phone.replace(/[^0-9]/g, '') === digitsOnly)
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. User not found.'
      });
    }

    const computedHash = hashPassword(rawPassword, user.salt);
    if (computedHash !== user.passwordHash) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Password incorrect.'
      });
    }

    // Refresh session token
    const token = generateToken();
    user.token = token;
    user.tokenExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    writeDB(db);

    return res.json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      token,
      user: formatUserProfile(user)
    });
  } catch (err) {
    console.error('[Auth Error: login]', err);
    return res.status(500).json({
      success: false,
      message: 'Sign in failed due to a server error.'
    });
  }
};

// GET /api/auth/me - Validate current session token
exports.getMe = (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'No authorization token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const db = readDB();
    db.users = db.users || [];

    const user = db.users.find(u => u.token === token);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid or expired session token.' });
    }

    return res.json({
      success: true,
      user: formatUserProfile(user)
    });
  } catch (err) {
    console.error('[Auth Error: getMe]', err);
    return res.status(500).json({ success: false, message: 'Failed to authenticate session.' });
  }
};

// POST /api/auth/logout - Invalidate active session
exports.logout = (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const db = readDB();
      db.users = db.users || [];
      const user = db.users.find(u => u.token === token);
      if (user) {
        user.token = null;
        writeDB(db);
      }
    }
    return res.json({ success: true, message: 'Logged out successfully.' });
  } catch (err) {
    return res.json({ success: true, message: 'Logged out.' });
  }
};

// POST /api/auth/demo/:role - Quick demo sign-in helper
exports.demoLogin = (req, res) => {
  try {
    const { role } = req.params;
    const db = readDB();
    db.users = db.users || [];

    const targetUser = db.users.find(u => u.role === (role === 'admin' ? 'admin' : 'user'));
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'Demo account not found.' });
    }

    const token = generateToken();
    targetUser.token = token;
    writeDB(db);

    return res.json({
      success: true,
      message: `Signed in as Demo ${targetUser.role.toUpperCase()} (${targetUser.name})`,
      token,
      user: formatUserProfile(targetUser)
    });
  } catch (err) {
    console.error('[Auth Error: demoLogin]', err);
    return res.status(500).json({ success: false, message: 'Demo login failed.' });
  }
};
