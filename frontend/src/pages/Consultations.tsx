import React, { useState } from 'react';
import { 
  Stethoscope, 
  Calendar, 
  User, 
  Search, 
  Filter,
  Plus,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Consultations: React.FC = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');

  // Mock data
  const consultations = [
    { id: '1', patient: 'Jean Dupont', doctor: 'Dr. Jones', date: '21/04/2026', time: '14:30', motif: 'Fièvre persistante', status: 'En attente' },
    { id: '2', patient: 'Marie Curie', doctor: 'Dr. Smith', date: '21/04/2026', time: '15:15', motif: 'Doublement de vision', status: 'En cours' },
    { id: '3', patient: 'Paul Atreides', doctor: 'Dr. Jones', date: '20/04/2026', time: '10:00', motif: 'Toux sèche', status: 'Terminé' },
  ];

  return (
    <div className="animate-fade">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 600 }}>Consultations Médicales</h2>
          <p style={{ color: 'var(--text-muted)' }}>Gérez vos rendez-vous et le suivi des patients.</p>
        </div>
        {(user?.role === 'DOCTOR' || user?.role === 'NURSE') && (
          <button className="btn btn-primary">
            <Plus size={20} /> Programmer une Consultation
          </button>
        )}
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search className="input-icon" size={18} />
            <input 
              type="text" 
              placeholder="Rechercher par patient ou motif..." 
              style={{ width: '100%', padding: '12px 12px 12px 42px' }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="btn btn-secondary"><Filter size={18} /> Filtres</button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {consultations.map(c => (
            <div key={c.id} style={{ 
              background: 'rgba(15, 23, 42, 0.4)', 
              borderRadius: '16px', 
              padding: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              border: '1px solid var(--glass-border)',
              transition: 'transform 0.2s',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.01)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <div style={{ background: 'var(--glass)', padding: '12px', borderRadius: '12px', color: 'var(--sky-blue)' }}>
                  <Calendar size={24} />
                </div>
                <div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>{user?.role === 'PATIENT' ? c.doctor : c.patient}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{c.date} à {c.time} • {c.motif}</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                <span className={`badge ${c.status === 'Terminé' ? 'badge-success' : c.status === 'En cours' ? 'badge-warning' : 'badge-danger'}`}>
                  {c.status}
                </span>
                <ChevronRight size={20} color="var(--text-muted)" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Consultations;
