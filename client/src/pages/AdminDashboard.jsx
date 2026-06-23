import { useEffect, useState } from 'react';
import api from '../api';

const STATUSES = ['new', 'contacted', 'quoted', 'closed'];
const EMPTY_FORM = { title: '', description: '' };

export default function AdminDashboard() {
  const [tab, setTab] = useState('inquiries');
  const [inquiries, setInquiries] = useState([]);
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);

  const loadInquiries = () => api.get('/admin/inquiries').then(({ data }) => setInquiries(data));
  const loadServices = () => api.get('/services').then(({ data }) => setServices(data));

  useEffect(() => {
    loadInquiries();
    loadServices();
  }, []);

  const handleStatusChange = async (id, status) => {
    await api.patch(`/admin/inquiries/${id}/status`, { status });
    loadInquiries();
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) {
      await api.patch(`/admin/services/${editingId}`, form);
    } else {
      await api.post('/admin/services', form);
    }
    resetForm();
    loadServices();
  };

  const handleEdit = (service) => {
    setEditingId(service.id);
    setForm({ title: service.title, description: service.description });
  };

  const handleDelete = async (id) => {
    await api.delete(`/admin/services/${id}`);
    loadServices();
  };

  return (
    <div className="page-section">
      <h1>Admin Dashboard</h1>
      <div className="admin-tabs">
        <button className={tab === 'inquiries' ? 'active' : ''} onClick={() => setTab('inquiries')}>
          Inquiries
        </button>
        <button className={tab === 'services' ? 'active' : ''} onClick={() => setTab('services')}>
          Services
        </button>
      </div>

      {tab === 'inquiries' && (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Contact</th>
              <th>Service</th>
              <th>Message</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {inquiries.map((inq) => (
              <tr key={inq.id}>
                <td>
                  {inq.name}
                  <br />
                  <small>{inq.company}</small>
                </td>
                <td>
                  {inq.email}
                  <br />
                  <small>{inq.phone}</small>
                </td>
                <td>{inq.service_interested || '—'}</td>
                <td className="message-cell">{inq.message}</td>
                <td>
                  <select value={inq.status} onChange={(e) => handleStatusChange(inq.id, e.target.value)}>
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
            {inquiries.length === 0 && (
              <tr>
                <td colSpan={5}>No inquiries yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {tab === 'services' && (
        <div className="admin-services">
          <form className="service-form" onSubmit={handleSubmit}>
            <input
              placeholder="Service title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
            <input
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <button type="submit">{editingId ? 'Update Service' : 'Add Service'}</button>
            {editingId && (
              <button type="button" onClick={resetForm}>
                Cancel
              </button>
            )}
          </form>

          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Description</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.id}>
                  <td>{s.title}</td>
                  <td>{s.description}</td>
                  <td>
                    <button onClick={() => handleEdit(s)}>Edit</button>
                    <button onClick={() => handleDelete(s.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
