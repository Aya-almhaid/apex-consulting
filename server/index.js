import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from './db.js';
import { requireAuth, requireRole } from './auth.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

function signToken(user) {
  return jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// --- Auth (admin only, no public registration) ---
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  res.json({ token: signToken(user), user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

// --- Services (public read) ---
app.get('/api/services', (req, res) => {
  res.json(db.prepare('SELECT * FROM services ORDER BY id').all());
});

// --- Services (admin write) ---
app.post('/api/admin/services', requireAuth, requireRole('admin'), (req, res) => {
  const { title, description } = req.body;
  if (!title) return res.status(400).json({ message: 'title is required' });

  const { lastInsertRowid } = db
    .prepare('INSERT INTO services (title, description) VALUES (?, ?)')
    .run(title, description || '');

  res.status(201).json(db.prepare('SELECT * FROM services WHERE id = ?').get(lastInsertRowid));
});

app.patch('/api/admin/services/:id', requireAuth, requireRole('admin'), (req, res) => {
  const existing = db.prepare('SELECT * FROM services WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ message: 'Service not found' });

  const { title, description } = req.body;
  db.prepare('UPDATE services SET title = ?, description = ? WHERE id = ?').run(
    title ?? existing.title,
    description ?? existing.description,
    req.params.id
  );

  res.json(db.prepare('SELECT * FROM services WHERE id = ?').get(req.params.id));
});

app.delete('/api/admin/services/:id', requireAuth, requireRole('admin'), (req, res) => {
  const result = db.prepare('DELETE FROM services WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ message: 'Service not found' });
  res.status(204).end();
});

// --- Testimonials (public read) ---
app.get('/api/testimonials', (req, res) => {
  res.json(db.prepare('SELECT * FROM testimonials ORDER BY id').all());
});

// --- Inquiries (public submit) ---
app.post('/api/inquiries', (req, res) => {
  const { name, email, phone, company, service_interested, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ message: 'name, email, and message are required' });
  }

  const { lastInsertRowid } = db
    .prepare(
      'INSERT INTO inquiries (name, email, phone, company, service_interested, message) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .run(name, email, phone || '', company || '', service_interested || '', message);

  res.status(201).json(db.prepare('SELECT * FROM inquiries WHERE id = ?').get(lastInsertRowid));
});

// --- Inquiries (admin) ---
app.get('/api/admin/inquiries', requireAuth, requireRole('admin'), (req, res) => {
  res.json(db.prepare('SELECT * FROM inquiries ORDER BY created_at DESC').all());
});

app.patch('/api/admin/inquiries/:id/status', requireAuth, requireRole('admin'), (req, res) => {
  const { status } = req.body;
  if (!['new', 'contacted', 'quoted', 'closed'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }
  const result = db.prepare('UPDATE inquiries SET status = ? WHERE id = ?').run(status, req.params.id);
  if (result.changes === 0) return res.status(404).json({ message: 'Inquiry not found' });
  res.json(db.prepare('SELECT * FROM inquiries WHERE id = ?').get(req.params.id));
});

const PORT = process.env.PORT || 5008;
app.listen(PORT, () => console.log(`Apex Consulting server running on port ${PORT}`));
