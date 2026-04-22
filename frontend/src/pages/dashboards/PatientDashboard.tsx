import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  FileText, 
  History, 
  Clock,
  ArrowRight,
  Loader2,
  AlertCircle
} from 'lucide-react';
import api from '../../api';

interface Consultation {
  id: string;
  date_debut?: string;
  doctor_id?: string;
  motif?: string;
  status?: string;
}

interface Prescription {
  id: string;
  medicament: string;
  dosage: string;
  duree: string;
  created_at: string;
}

const PatientDashboard: React.FC = () => {
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [consultResp, prescResp] = await Promise.all([
        api.get('/patients/consultations'),
        api.get('/patients/prescriptions')
      ]);

      setConsultations(consultResp.data || []);
      setPrescriptions(prescResp.data || []);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Erreur lors du chargement des données');
      // Fallback demo data
      setConsultations([
        { id: '1', motif: 'Contrôle annuel', status: 'COMPLETEE', date_debut: new Date().toISOString() },
      ]);
      setPrescriptions([
        { id: '1', medicament: 'Amoxicilline', dosage: '500mg', duree: '7 jours', created_at: new Date().toISOString() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade">
      <div className="stat-grid">
        <div className="glass-panel stat-card">
          <div className="stat-icon" style={{ background: 'rgba(42, 168, 224, 0.1)', color: 'var(--sky-blue)' }}>
            <Calendar size={28} />
          </div>
          <div>
            <p className="input-label" style={{ marginBottom: 4 }}>Prochain RDV</p>
            <h3 style={{ fontSize: '1.25rem' }}>À définir</h3>
          </div>
        </div>
        <div className="glass-panel stat-card">
          <div className="stat-icon" style={{ background: 'rgba(38, 191, 165, 0.1)', color: 'var(--turquoise)' }}>
            <FileText size={28} />
          </div>
          <div>
            <p className="input-label" style={{ marginBottom: 4 }}>Ordonnances Actives</p>
            <h3 style={{ fontSize: '1.25rem' }}>{prescriptions.length}</h3>
          </div>
        </div>
      </div>

      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.1)',
          borderLeft: '4px solid var(--danger)',
          padding: '1rem',
          borderRadius: '8px',
          marginBottom: '2rem',
          color: '#fca5a5',
          display: 'flex',
          gap: '12px'
        }}>
          <AlertCircle size={20} style={{ flexShrink: 0 }} />
          {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.25rem' }}>Historique des Consultations</h2>
          </div>

          {loading ? (
            <div style={{ padding: '2rem', textAlign: 'center' }}>
              <Loader2 className="animate-spin" size={32} style={{ margin: '0 auto' }} />
            </div>
          ) : consultations.length > 0 ? (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Motif</th>
                  <th>Statut</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {consultations.map(c => (
                  <tr key={c.id}>
                    <td>{c.date_debut ? new Date(c.date_debut).toLocaleDateString() : '-'}</td>
                    <td>{c.motif || '-'}</td>
                    <td>
                      <span className={`badge ${c.status === 'COMPLETEE' ? 'badge-success' : c.status === 'EN_COURS' ? 'badge-warning' : 'badge-secondary'}`}>
                        {c.status || 'PREVUE'}
                      </span>
                    </td>
                    <td>
                      <button style={{ background: 'none', border: 'none', color: 'var(--sky-blue)', cursor: 'pointer' }}>
                        <ArrowRight size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
              Aucune consultation enregistrée
            </p>
          )}
        </div>

        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Mes Prescriptions</h2>
          {loading ? (
            <div style={{ padding: '2rem', textAlign: 'center' }}>
              <Loader2 className="animate-spin" size={24} style={{ margin: '0 auto' }} />
            </div>
          ) : prescriptions.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {prescriptions.map(p => (
                <div key={p.id} style={{
                  padding: '1rem',
                  background: 'rgba(15, 23, 42, 0.4)',
                  borderRadius: '12px',
                  borderLeft: '4px solid var(--sky-blue)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 600 }}>{p.medicament}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {new Date(p.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: 0 }}>
                    {p.dosage} • {p.duree}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>
              Aucune prescription active
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
