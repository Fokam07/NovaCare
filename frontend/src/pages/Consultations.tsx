import React, { useState, useEffect } from 'react';
import { 
  Stethoscope, 
  Calendar, 
  User, 
  Search, 
  Filter,
  Plus,
  ChevronRight,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api';

interface Consultation {
  id: string;
  patient?: { prenom: string; nom: string };
  doctor?: { prenom: string; nom: string };
  date_debut?: string;
  motif?: string;
  status?: string;
}

const Consultations: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchConsultations();
  }, [user?.id, user?.role]);

  const fetchConsultations = async () => {
    try {
      setLoading(true);
      let response;

      if (user?.role === 'DOCTOR') {
        response = await api.get('/doctors/consultations');
      } else if (user?.role === 'PATIENT') {
        response = await api.get('/patients/consultations');
      } else if (user?.role === 'NURSE') {
        // Nurses can see all consultations
        response = await api.get('/consultations');
      } else {
        response = await api.get('/consultations');
      }

      setConsultations(response.data || []);
    } catch (err) {
      console.error('Error fetching consultations:', err);
      setError('Erreur lors du chargement des consultations');
      // Fallback
      setConsultations([
        { id: '1', patient: { prenom: 'Jean', nom: 'Dupont' }, doctor: { prenom: 'Jones', nom: '' }, date_debut: new Date().toISOString(), motif: 'Fièvre', status: 'PREVUE' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status?: string) => {
    if (status === 'COMPLETEE' || status === 'Terminé') return 'badge-success';
    if (status === 'EN_COURS' || status === 'En cours') return 'badge-warning';
    return 'badge-secondary';
  };

  const getStatusText = (status?: string) => {
    if (status === 'PREVUE' || status === 'PENDING') return 'En attente';
    if (status === 'EN_COURS') return 'En cours';
    if (status === 'COMPLETEE') return 'Terminée';
    return status || 'Inconnue';
  };

  const filteredConsultations = consultations.filter(c => {
    const searchText = `${c.patient?.prenom} ${c.patient?.nom} ${c.doctor?.prenom} ${c.doctor?.nom} ${c.motif}`.toLowerCase();
    return searchText.includes(searchTerm.toLowerCase());
  });

  return (
    <div className="animate-fade">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 600 }}>Consultations Médicales</h2>
          <p style={{ color: 'var(--text-muted)' }}>Gérez vos rendez-vous et le suivi des patients.</p>
        </div>
        {(user?.role === 'DOCTOR' || user?.role === 'NURSE') && (
          <button 
            onClick={() => navigate('/dashboard')}
            className="btn btn-primary"
          >
            <Plus size={20} /> Nouvelle Consultation
          </button>
        )}
      </div>

      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.1)',
          borderLeft: '4px solid var(--danger)',
          padding: '1rem',
          borderRadius: '8px',
          marginBottom: '1.5rem',
          color: '#fca5a5',
          display: 'flex',
          gap: '12px'
        }}>
          <AlertCircle size={20} style={{ flexShrink: 0 }} />
          {error}
        </div>
      )}

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search className="input-icon" size={18} />
            <input 
              type="text" 
              placeholder="Rechercher..." 
              style={{ width: '100%', padding: '12px 12px 12px 42px' }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '4rem', textAlign: 'center' }}>
            <Loader2 className="animate-spin" size={40} style={{ margin: '0 auto' }} />
          </div>
        ) : filteredConsultations.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {filteredConsultations.map(c => (
              <div 
                key={c.id}
                onClick={() => navigate(`/consultations/${c.id}/details`)}
                style={{ 
                  background: 'rgba(15, 23, 42, 0.4)', 
                  borderRadius: '16px', 
                  padding: '1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  border: '1px solid var(--glass-border)',
                  transition: 'transform 0.2s, background 0.2s',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(1.01)';
                  e.currentTarget.style.background = 'rgba(15, 23, 42, 0.6)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.background = 'rgba(15, 23, 42, 0.4)';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flex: 1 }}>
                  <div style={{ background: 'var(--glass)', padding: '12px', borderRadius: '12px', color: 'var(--sky-blue)' }}>
                    <Calendar size={24} />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>
                      {user?.role === 'PATIENT' 
                        ? `Dr. ${c.doctor?.prenom} ${c.doctor?.nom}` 
                        : `${c.patient?.prenom} ${c.patient?.nom}`
                      }
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      {c.date_debut ? new Date(c.date_debut).toLocaleString() : 'Date non définie'} • {c.motif || 'Motif non spécifié'}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                  <span className={`badge ${getStatusColor(c.status)}`}>
                    {getStatusText(c.status)}
                  </span>
                  <ChevronRight size={20} color="var(--text-muted)" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Stethoscope size={64} style={{ opacity: 0.2, marginBottom: '1rem' }} />
            <p>Aucune consultation trouvée</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Consultations;
