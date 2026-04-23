import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pill, Download, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';
import api from '../api';

interface Prescription {
  id: string;
  medicament: string;
  dosage: string;
  duree: string;
  created_at: string;
  doctor?: { prenom: string; nom: string };
}

const PrescriptionView: React.FC = () => {
  const navigate = useNavigate();
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const fetchPrescriptions = async () => {
    try {
      setLoading(true);
      const response = await api.get('/patients/prescriptions');
      setPrescriptions(response.data || []);
    } catch (err) {
      console.error('Error fetching prescriptions:', err);
      setError('Erreur lors du chargement des ordonnances');
      // Fallback
      setPrescriptions([
        { id: '1', medicament: 'Amoxicilline', dosage: '500mg, 3x/jour', duree: '7 jours', created_at: new Date().toISOString() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = () => {
    alert('Téléchargement PDF - Fonctionnalité en développement');
  };

  return (
    <div className="animate-fade">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '2rem' }}>
        <button
          onClick={() => navigate(-1)}
          className="btn btn-secondary"
          style={{ padding: '8px', minWidth: 'auto' }}
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 style={{ fontSize: '1.8rem', margin: 0 }}>Mes Ordonnances</h1>
          <p style={{ color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
            Consulter et gérer vos prescriptions médicales
          </p>
        </div>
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

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {loading ? (
          <div style={{ gridColumn: '1 / -1', padding: '4rem', textAlign: 'center' }}>
            <Loader2 className="animate-spin" size={40} style={{ margin: '0 auto' }} />
          </div>
        ) : prescriptions.length > 0 ? (
          prescriptions.map(p => (
            <div key={p.id} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '1rem' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  background: 'rgba(42, 168, 224, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--sky-blue)'
                }}>
                  <Pill size={24} />
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: '1.1rem', margin: '0 0 0.25rem 0' }}>{p.medicament}</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
                    {new Date(p.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div style={{
                background: 'rgba(15, 23, 42, 0.4)',
                padding: '1rem',
                borderRadius: '8px',
                marginBottom: '1rem'
              }}>
                <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem' }}>
                  <strong>Dosage:</strong> {p.dosage}
                </p>
                <p style={{ margin: 0, fontSize: '0.9rem' }}>
                  <strong>Durée:</strong> {p.duree}
                </p>
              </div>

              {p.doctor && (
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  Prescrit par: Dr. {p.doctor.prenom} {p.doctor.nom}
                </p>
              )}

              <button
                onClick={handleDownloadPDF}
                className="btn btn-secondary"
                style={{ width: '100%', marginTop: 'auto' }}
              >
                <Download size={16} /> Télécharger Ordonnance
              </button>
            </div>
          ))
        ) : (
          <div style={{ gridColumn: '1 / -1', padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Pill size={64} style={{ opacity: 0.2, marginBottom: '1rem' }} />
            <p>Aucune ordonnance enregistrée</p>
          </div>
        )}
      </div>

      {prescriptions.length > 0 && (
        <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <button
            onClick={handleDownloadPDF}
            className="btn btn-primary"
            style={{ padding: '14px 32px' }}
          >
            <Download size={18} /> Télécharger Toutes les Ordonnances (PDF)
          </button>
        </div>
      )}
    </div>
  );
};

export default PrescriptionView;
