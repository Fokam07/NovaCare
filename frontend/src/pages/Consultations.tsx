import React, { useState } from 'react';
import { 
  Stethoscope, 
  Calendar, 
  User, 
  Search, 
  Filter,
  Plus,
  ChevronRight,
  Clock,
  MessageSquare,
  Loader2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Consultations: React.FC = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('Tous');

  const consultations = [
    { id: '1', patient: 'Jean Dupont', doctor: 'Dr. Jones', date: '21/04/2026', time: '14:30', motif: 'Fièvre persistante', status: 'En attente' },
    { id: '2', patient: 'Marie Curie', doctor: 'Dr. Smith', date: '21/04/2026', time: '15:15', motif: 'Doublement de vision', status: 'En cours' },
    { id: '3', patient: 'Paul Atreides', doctor: 'Dr. Jones', date: '20/04/2026', time: '10:00', motif: 'Toux sèche', status: 'Terminé' },
    { id: '4', patient: 'Lucy Williams', doctor: 'Dr. Brown', date: '19/04/2026', time: '11:30', motif: 'Suivi diabète', status: 'Terminé' },
  ];

  const filteredConsultations = consultations.filter(c => 
    (filterStatus === 'Tous' || c.status === filterStatus) &&
    (c.patient.toLowerCase().includes(searchTerm.toLowerCase()) || 
     c.motif.toLowerCase().includes(searchTerm.toLowerCase()) ||
     c.doctor.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getStatusStyle = (status: string) => {
    const styles: Record<string, { bg: string, text: string, icon: string }> = {
      'En attente': { bg: '#f59e0b20', text: '#fbbf24', icon: '⏳' },
      'En cours': { bg: '#3b82f620', text: '#60a5fa', icon: '⚕️' },
      'Terminé': { bg: '#22c55e20', text: '#86efac', icon: '✅' }
    };
    return styles[status] || { bg: '#9333ea20', text: '#d8b4fe', icon: '•' };
  };

  const stats = {
    total: consultations.length,
    enAttente: consultations.filter(c => c.status === 'En attente').length,
    enCours: consultations.filter(c => c.status === 'En cours').length,
    terminees: consultations.filter(c => c.status === 'Terminé').length,
  };

  return (
    <div className="animate-fade" style={{ padding: '2rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '0.5rem' }}>
              <Stethoscope size={32} style={{ color: 'var(--sky-blue)' }} />
              <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-main)' }}>🏥 Consultations Médicales</h1>
            </div>
            <p style={{ color: 'var(--text-muted)' }}>Gérez vos rendez-vous et le suivi des patients</p>
          </div>
          {(user?.role === 'DOCTOR' || user?.role === 'NURSE') && (
            <button className="btn btn-primary">
              <Plus size={20} /> Programmer
            </button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid var(--sky-blue)' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Total</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{stats.total}</div>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid #f59e0b' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>En Attente</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#fbbf24' }}>{stats.enAttente}</div>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid #3b82f6' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>En Cours</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#60a5fa' }}>{stats.enCours}</div>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid var(--turquoise)' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Terminées</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--turquoise)' }}>{stats.terminees}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '250px' }}>
            <Search className="input-icon" size={18} />
            <input 
              type="text" 
              placeholder="Rechercher patient, médecin, motif..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '100%', padding: '12px 12px 12px 42px' }}
            />
          </div>
          <select 
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ 
              padding: '12px 1rem', 
              background: 'var(--glass)', 
              border: '1px solid var(--glass-border)', 
              borderRadius: '12px',
              color: 'white',
              minWidth: '150px'
            }}>
            <option>Tous</option>
            <option>En attente</option>
            <option>En cours</option>
            <option>Terminé</option>
          </select>
        </div>
      </div>

      {/* Consultations List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {filteredConsultations.map((c, idx) => {
          const statusStyle = getStatusStyle(c.status);
          return (
            <div 
              key={c.id} 
              className="glass-panel"
              style={{
                padding: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transition: 'all 0.3s',
                cursor: 'pointer',
                borderLeft: `4px solid ${statusStyle.text}`
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateX(4px)';
                e.currentTarget.style.background = 'rgba(42, 168, 224, 0.08)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateX(0)';
                e.currentTarget.style.background = 'rgba(15, 23, 42, 0.4)';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flex: 1 }}>
                <div style={{ 
                  background: statusStyle.bg, 
                  padding: '12px', 
                  borderRadius: '12px', 
                  color: statusStyle.text,
                  fontSize: '1.5rem'
                }}>
                  {statusStyle.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                    {user?.role === 'PATIENT' ? c.doctor : c.patient}
                  </div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                    {c.motif}
                  </div>
                  <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Calendar size={14} /> {c.date}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={14} /> {c.time}
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <span style={{
                  background: statusStyle.bg,
                  color: statusStyle.text,
                  padding: '0.5rem 1rem',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  fontWeight: '600'
                }}>
                  {c.status}
                </span>
                <ChevronRight size={20} style={{ color: 'var(--text-muted)' }} />
              </div>
            </div>
          );
        })}
      </div>

      {filteredConsultations.length === 0 && (
        <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <Stethoscope size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
          <p>Aucune consultation ne correspond à votre recherche</p>
        </div>
      )}
    </div>
  );
};

export default Consultations;
