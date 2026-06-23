import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function Home() {
  const [services, setServices] = useState([]);
  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    api.get('/services').then(({ data }) => setServices(data.slice(0, 3)));
    api.get('/testimonials').then(({ data }) => setTestimonials(data));
  }, []);

  return (
    <div>
      <section className="hero">
        <h1>Strategic Consulting for Growing Businesses</h1>
        <p>
          Apex Consulting helps companies navigate strategy, finance, marketing, and operations with
          experienced, hands-on advisors.
        </p>
        <Link to="/contact" className="btn-primary">
          Request a Free Consultation
        </Link>
      </section>

      <section className="section">
        <h2>What We Do</h2>
        <div className="service-grid">
          {services.map((s) => (
            <div className="service-card" key={s.id}>
              <h3>{s.title}</h3>
              <p>{s.description}</p>
            </div>
          ))}
        </div>
        <Link to="/services" className="see-all-link">
          See all services →
        </Link>
      </section>

      <section className="section section-alt">
        <h2>What Our Clients Say</h2>
        <div className="testimonial-grid">
          {testimonials.map((t) => (
            <div className="testimonial-card" key={t.id}>
              <p className="quote">"{t.quote}"</p>
              <div className="testimonial-author">
                <strong>{t.client_name}</strong>
                <span>{t.company}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
