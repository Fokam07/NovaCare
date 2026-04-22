import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Stethoscope, 
  FileEdit, 
  Clock,
  Search,
  CheckCircle2,
  Loader2,
  AlertCircle
} from 'lucide-react';
import api from '../../api';

interface Triage {
  id: string;
  patient_id: string;
  patient?: { prenom: string; nom: string };
  priority: string;
  status: string;
  created_at: string;
}

const DoctorDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [triages, setTriages] = useState<Triage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTriage, setSelectedTriage] = useState<Triage | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchTriages();
  }, []);

  const fetchTriages = async () => {
    try {
      setLoading(true);
      const response = await api.get('/doctors/triages');
      setTriages(response.data || []);
    } catch (error) {
      console.error('Error fetching triages:', error);
      // Fallback demo data
      setTriages([
        { id: '1', patient_id: 'PAT-001', patient: { prenom: 'Jean', nom: 'Dupont' }, priority: 'JAUNE', status: 'PENDING', created_at: new Date().toISOString() },
        { id: '2', patient_id: 'PAT-002', patient: { prenom: 'Marie', nom: 'Curie' }, priority: 'ORANGE', status: 'PENDING', created_at: new Date().toISOString() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleStartConsultation = async () => {
    if (!selectedTriage) return;

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      await api.post('/consultations/start', {
        patientId: selectedTriage.patient_id,
        triageId: selectedTriage.id,
        motif: 'Consultation suite à triage'
      });

      setSuccess('Consultation démarrée! Redirection...');
      setTimeout(() => navigate(`/consultations/${selectedTriage.id}/details`), 1500);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erreur lors du démarrage');
    } finally {
      setSaving(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    if (priority.includes('ROUGE') || priority.includes('CRITICAL')) return '#dc2626';
    if (priority.includes('ORANGE') || priority.includes('URGENT')) return '#f97316';
    if (priority.includes('JAUNE')) return '#eab308';
    return '#22c55e';
  };

  return (
    <div className="animate-fade">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '2rem' }}>
        <Stethoscope size={32} color="var(--sky-blue)" />
        <h1 style={{ fontSize: '1.8rem' }}>Consultations - Ma File d'Attente</h1>
      </div>

      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.1)',
          borderLeft: '4px solid var(--danger)',
          padding: '1rem',
          borderRadius: '8px',
          marginBottom: '1.5rem',
          color: '#fca5a5'
        }}>
          {error}
        </div>
      )}

      {success && (
        <div style={{
          background: 'rgba(34, 197, 94, 0.1)',
          borderLeft: '4px solid var(--success)',
          padding: '1rem',
          borderRadius: '8px',
          marginBottom: '1.5rem',
          color: '#86efac'
        }}>
          {success}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '2rem' }}>
        
        {/* Patient List Section */}
        <div className="glass-panel" style={{ padding: '2rem', height: 'fit-content' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.25rem' }}>File d'Attente</h2>
            <span className="badge badge-warning">{triages.length} Patients</span>
          </div>

          {loading ? (
            <div style={{ padding: '2rem', textAlign: 'center' }}>
              <Loader2 className="animate-spin" size={24} style={{ margin: '0 auto' }} />
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '600px', overflowY: 'auto' }}>
              {triages.map(t => (
                <div 
                  key={t.id} 
                  onClick={() => setSelectedTriage(t)}
                  style={{ 
                    padding: '1rem', 
                    background: selectedTriage?.id === t.id ? 'rgba(42, 168, 224, 0.15)' : 'rgba(15, 23, 42, 0.4)', 
                    borderRadius: '12px',
                    cursor: 'pointer',
                    border: selectedTriage?.id === t.id ? '1px solid var(--sky-blue)' : '1px solid transparent',
                    borderLeft: `4px solid ${getPriorityColor(t.priority)}`,
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span style={{ fontWeight: 600 }}>{t.patient?.prenom} {t.patient?.nom}</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{t.patient_id}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      <Clock size={12} style={{ display: 'inline', marginRight: '4px' }} />
                      {new Date(t.created_at).toLocaleTimeString()}
                    </span>
                    <span style={{ 
                      fontSize: '0.75rem', 
                      color: getPriorityColor(t.priority),
                      fontWeight: 700,
                      textTransform: 'uppercase'
                    }}>● {t.priority}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Consultation Section */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          {selectedTriage ? (
            <div className="animate-fade">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.5rem' }}>Consultation</h2>
                  <p style={{ color: 'var(--text-muted)' }}>{selectedTriage.patient?.prenom} {selectedTriage.patient?.nom}</p>
                </div>
                <button className="btn btn-secondary" onClick={() => setSelectedTriage(null)}>Fermer</button>
              </div>

              <div style={{
                background: 'rgba(15, 23, 42, 0.4)',
                padding: '1rem',
                borderRadius: '12px',
                marginBottom: '1.5rem',
                borderLeft: `4px solid ${getPriorityColor(selectedTriage.priority)}`
              }}>
                <p style={{ fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                  <strong>Priorité:</strong> <span style={{ color: getPriorityColor(selectedTriage.priority), fontWeight: 700 }}>
                    {selectedTriage.priority}
                  </span>
                </p>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Arrivée: {new Date(selectedTriage.created_at).toLocaleString()}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => navigate(`/consultations/${selectedTriage.id}/details`)}
                  className="btn btn-secondary"
                >
                  <FileEdit size={18} /> Voir Détails
                </button>
                <button
                  onClick={handleStartConsultation}
                  disabled={saving}
                  className="btn btn-primary"
                  style={{ padding: '12px 24px' }}
                >
                  {saving ? (
                    <>
                      <Loader2 className="animate-spin" size={18} /> Démarrage...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={18} /> Démarrer Consultation
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div style={{ 
              height: '400px', 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: 'var(--text-muted)',
              textAlign: 'center'
            }}>
              <Stethoscope size={64} style={{ marginBottom: '1rem', opacity: 0.2 }} />
              <h3>Sélectionnez un patient</h3>
              <p>Choisissez un patient dans la file d'attente pour démarrer la consultation.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
