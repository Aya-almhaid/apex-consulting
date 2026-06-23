import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function Services() {
  const [services, setServices] = useState([]);

  useEffect(() => {
    api.get('/services').then(({ data }) => setServices(data));
  }, []);

  return (
    <div className="page-section">
      <h1>Our Services</h1>
      <div className="service-grid">
        {services.map((s) => (
          <div className="service-card" key={s.id}>
            <h3>{s.title}</h3>
            <p>{s.description}</p>
          </div>
        ))}
      </div>
      <div className="cta-banner">
        <p>Not sure which service fits your needs?</p>
        <Link to="/contact" className="btn-primary">
          Talk to an Advisor
        </Link>
      </div>
    </div>
  );
}
