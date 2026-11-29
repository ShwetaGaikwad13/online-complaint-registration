const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../../../../../../../../../server/server/config/server/models/User');
const Agent = require('../../../../../../../../../server/server/config/server/models/server/models/server/models/Agent');
const signToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '7d' });

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone, role, department } = req.body;

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      res.status(400);
      throw new Error('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const assignedRole = role === 'AGENT' ? 'AGENT' : 'USER';

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: assignedRole,
    });

    if (assignedRole === 'AGENT') {
      await Agent.create({
        userId: user._id,
        department: department || 'General Support',
      });
    }

    res.status(201).json({
      token: signToken(user._id, user.role),
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    res.status(200).json({
      token: signToken(user._id, user.role),
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
};

exports.logout = async (req, res, next) => {
  try {
    res.status(200).json({ message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
};

exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
};
