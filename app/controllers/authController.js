const jwt = require('jsonwebtoken');
const User = require('../models/User');
const jwtConfig = require('../config/jwt');

exports.register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Todos los campos son obligatorios' });
  }

  const existing = await User.findByEmail(email);
  if (existing) {
    return res.status(400).json({ message: 'El email ya está registrado' });
  }

  const id = await User.create({ name, email, password });
  const token = jwt.sign({ id, email, role: 'client' }, jwtConfig.secret, { expiresIn: jwtConfig.expiresIn });

  res.status(201).json({
    message: 'Usuario registrado exitosamente',
    token,
    user: { id, name, email, role: 'client' }
  });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email y contraseña son obligatorios' });
  }

  const user = await User.findByEmail(email);
  if (!user) {
    return res.status(401).json({ message: 'Credenciales inválidas' });
  }

  const valid = await User.comparePassword(password, user.password);
  if (!valid) {
    return res.status(401).json({ message: 'Credenciales inválidas' });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    jwtConfig.secret,
    { expiresIn: jwtConfig.expiresIn }
  );

  res.json({
    message: 'Inicio de sesión exitoso',
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
};

exports.me = async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
  res.json(user);
};
