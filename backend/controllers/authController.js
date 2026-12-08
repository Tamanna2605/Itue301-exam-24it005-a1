const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) return res.status(400).json({ success: false, message: 'name, email and password are required' });
    const hash = await bcrypt.hash(password, 10);
    const customer = await Customer.create({ name, email, password: hash, phone, role: 'customer' });
    res.status(201).json({ success: true, customer: { id: customer._id, name: customer.name, email: customer.email, role: customer.role } });
  } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const customer = await Customer.findOne({ email }).select('+password');
    if (!customer || !(await bcrypt.compare(password || '', customer.password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    const token = jwt.sign({ id: customer._id.toString(), role: customer.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1h' });
    res.json({ success: true, token, customer: { id: customer._id, name: customer.name, email: customer.email, role: customer.role } });
  } catch (err) { next(err); }
};
