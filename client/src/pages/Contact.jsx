import { useEffect, useState } from 'react';
import api from '../api';

export default function Contact() {
  const [services, setServices] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '', service_interested: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/services').then(({ data }) => setServices(data));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/inquiries', form);
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit inquiry');
    }
  };

  if (submitted) {
    return (
      <div className="page-section">
        <h1>Thank You!</h1>
        <p>Your request has been received. One of our advisors will reach out within 1 business day.</p>
      </div>
    );
  }

  return (
    <div className="page-section">
      <h1>Request a Free Consultation</h1>
      <p className="subtitle">Tell us about your business and we'll get back to you shortly.</p>

      <form className="inquiry-form" onSubmit={handleSubmit}>
        <input
          placeholder="Full name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <input
          placeholder="Phone (optional)"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
        <input
          placeholder="Company (optional)"
          value={form.company}
          onChange={(e) => setForm({ ...form, company: e.target.value })}
        />
        <select
          value={form.service_interested}
          onChange={(e) => setForm({ ...form, service_interested: e.target.value })}
        >
          <option value="">Which service are you interested in?</option>
          {services.map((s) => (
            <option key={s.id} value={s.title}>
              {s.title}
            </option>
          ))}
        </select>
        <textarea
          placeholder="Tell us about your business and what you need help with"
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          rows={5}
          required
        />
        {error && <p className="message error">{error}</p>}
        <button type="submit">Submit Request</button>
      </form>
    </div>
  );
}
