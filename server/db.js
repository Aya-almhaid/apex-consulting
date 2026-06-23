import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';

export const db = new Database(process.env.DB_PATH || 'apex.db');

const SERVICES = [
  { title: 'Business Strategy', description: 'Growth planning, market positioning, and competitive analysis to set a clear direction.' },
  { title: 'Financial Planning', description: 'Budgeting, forecasting, and cash flow management tailored to your business stage.' },
  { title: 'Marketing Consulting', description: 'Brand positioning, campaign strategy, and customer acquisition planning.' },
  { title: 'IT Consulting', description: 'Technology audits, system modernization, and digital transformation roadmaps.' },
  { title: 'HR Consulting', description: 'Org design, hiring strategy, and performance management frameworks.' },
  { title: 'Legal Advisory', description: 'Contract review, compliance guidance, and risk assessment for growing businesses.' },
];

const TESTIMONIALS = [
  { client_name: 'Laila Hassan', company: 'Northwind Retail', quote: 'Apex helped us restructure our entire go-to-market strategy. Revenue grew 40% in six months.', rating: 5 },
  { client_name: 'Marcus Webb', company: 'Webb & Co.', quote: 'Their financial planning team caught cash flow issues we hadn\'t even noticed yet.', rating: 5 },
  { client_name: 'Priya Nair', company: 'Brightline Tech', quote: 'Professional, responsive, and genuinely invested in our success. Highly recommend.', rating: 5 },
  { client_name: 'Tomás Rivera', company: 'Rivera Logistics', quote: 'The IT roadmap they built saved us from a costly system migration mistake.', rating: 4 },
];

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS testimonials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_name TEXT NOT NULL,
    company TEXT NOT NULL DEFAULT '',
    quote TEXT NOT NULL,
    rating INTEGER NOT NULL DEFAULT 5,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    company TEXT NOT NULL DEFAULT '',
    service_interested TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'new',
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

if (!db.prepare('SELECT id FROM users WHERE email = ?').get('admin@apexconsulting.com')) {
  db.prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)').run(
    'Admin',
    'admin@apexconsulting.com',
    bcrypt.hashSync('admin123', 10),
    'admin'
  );
  console.log('Seeded admin account.');
}

if (db.prepare('SELECT COUNT(*) as count FROM services').get().count === 0) {
  const insert = db.prepare('INSERT INTO services (title, description) VALUES (?, ?)');
  for (const s of SERVICES) insert.run(s.title, s.description);
  console.log(`Seeded ${SERVICES.length} services.`);
}

if (db.prepare('SELECT COUNT(*) as count FROM testimonials').get().count === 0) {
  const insert = db.prepare('INSERT INTO testimonials (client_name, company, quote, rating) VALUES (?, ?, ?, ?)');
  for (const t of TESTIMONIALS) insert.run(t.client_name, t.company, t.quote, t.rating);
  console.log(`Seeded ${TESTIMONIALS.length} testimonials.`);
}
