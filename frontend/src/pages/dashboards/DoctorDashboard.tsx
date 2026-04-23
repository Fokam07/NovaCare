import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Stethoscope, 
  FileEdit, 
  CheckCircle2,
  AlertCircle,
  Loader2
} from 'lucide-react';
import api from '../../api';

interface Patient {
  id: string;
  nom: string;
  prenom: string;
  sexe: string;
  date_naissance: string;
  telephone: string;
  adresse: string;
  assigned_doctor_id?: string;
}

interface Consultation {
  id: string;
  patient_id: string;
  doctor_id: string;
  triage_id: string;
  motif?: string;
  diagnostic?: string;
  prescription?: string;
  status: string;
  created_at: string;
}

const DoctorDashboard: React.FC = () => {
  const [myPatients, setMyPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [consultationForm, setConsultationForm] = useState({
    diagnostic: '',
    prescription: ''
  });
  const [triageId, setTriageId] = useState('');

  // Fetch doctor's assigned patients
  useEffect(() => {
    fetchMyPatients();
  }, []);

  const fetchMyPatients = async () => {
    try {
      setLoading(true);
      const response = await api.get('/doctors/my-patients');
      const patients = Array.isArray(response.data.data) ? response.data.data : 
                       Array.isArray(response.data) ? response.data : [];
      setMyPatients(patients);
      console.log('✅ Patients du docteur récupérés:', patients);
    } catch (error) {
      console.error('❌ Erreur lors de la récupération des patients:', error);
      setMyPatients([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateConsultation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient || !consultationForm.diagnostic) {
      alert('Veuillez remplir tous les champs');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/doctors/consultations', {
        patient_id: selectedPatient.id,
        triage_id: triageId || 'default-triage',
        motif: 'Consultation médicale',
        diagnostic: consultationForm.diagnostic,
        prescription: consultationForm.prescription
      });

      alert('✅ Consultation créée avec succès!');
      setConsultationForm({ diagnostic: '', prescription: '' });
      setSelectedPatient(null);
    } catch (error: any) {
      alert('❌ Erreur: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade">
      {/* Header avec Logo */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2.5rem', paddingBottom: '2rem', borderBottom: '2px solid var(--glass-border)' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
            👨‍⚕️ Dashboard Médecin
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Consultations et suivi des patients assignés</p>
        </div>
        <img src="/logo.png" alt="Nova Care" style={{ height: '80px', width: 'auto', objectFit: 'contain' }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '2rem' }}>
        
        {/* Patient List Section */}
        <div className="glass-panel" style={{ padding: '2rem', height: 'fit-content' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.25rem' }}>👥 Mes Patients</h2>
            <span className="badge badge-success">{myPatients.length} Patient(s)</span>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <Loader2 className="animate-spin" size={24} style={{ margin: '0 auto' }} />
              <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>Chargement des patients...</p>
            </div>
          ) : myPatients.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              <Users size={48} style={{ opacity: 0.3, margin: '0 auto' }} />
              <p>Aucun patient assigné</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {myPatients.map(p => (
                <div 
                  key={p.id} 
                  onClick={() => setSelectedPatient(p)}
                  style={{ 
                    padding: '1rem', 
                    background: selectedPatient?.id === p.id ? 'rgba(42, 168, 224, 0.15)' : 'rgba(15, 23, 42, 0.4)', 
                    borderRadius: '12px',
                    cursor: 'pointer',
                    border: selectedPatient?.id === p.id ? '2px solid var(--sky-blue)' : '1px solid transparent',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span style={{ fontWeight: 600 }}>{p.prenom} {p.nom}</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{p.id}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{p.telephone}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--turquoise)' }}>✓ Assigné</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Consultation Form Section */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          {selectedPatient ? (
            <div className="animate-fade">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.5rem' }}>🏥 Consultation: {selectedPatient.prenom} {selectedPatient.nom}</h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Saisie du diagnostic et des prescriptions</p>
                </div>
                <button 
                  className="btn btn-secondary" 
                  onClick={() => setSelectedPatient(null)}
                  style={{ height: 'fit-content' }}
                >
                  Fermer
                </button>
              </div>

              <form onSubmit={handleCreateConsultation}>
                <div className="input-group">
                  <label className="input-label">📋 Diagnostic & Observations</label>
                  <textarea 
                    style={{ 
                      width: '100%', 
                      padding: '14px', 
                      background: 'rgba(15, 23, 42, 0.6)', 
                      border: '1px solid var(--glass-border)',
                      borderRadius: '12px',
                      color: 'white',
                      minHeight: '120px'
                    }} 
                    placeholder="Résultats de l'examen clinique..."
                    value={consultationForm.diagnostic}
                    onChange={(e) => setConsultationForm({ ...consultationForm, diagnostic: e.target.value })}
                    required
                  />
                </div>

                <div style={{ borderTop: '1px solid var(--glass-border)', margin: '2rem 0', paddingTop: '2rem' }}>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>💊 Prescription Médicale</h3>
                  <div className="input-group">
                    <label className="input-label">Médicaments & Posologie</label>
                    <textarea 
                      style={{ 
                        width: '100%', 
                        padding: '14px', 
                        background: 'rgba(15, 23, 42, 0.6)', 
                        border: '1px solid var(--glass-border)',
                        borderRadius: '12px',
                        color: 'white',
                        minHeight: '100px'
                      }} 
                      placeholder="Nom médicament, dosage, fréquence..."
                      value={consultationForm.prescription}
                      onChange={(e) => setConsultationForm({ ...consultationForm, prescription: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button 
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary" 
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                  >
                    {loading ? <Loader2 className="animate-spin" size={20} /> : <CheckCircle2 size={20} />}
                    {loading ? 'Création...' : 'Valider la Consultation'}
                  </button>
                  <button 
                    type="button"
                    className="btn btn-secondary"
                    style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <AlertCircle size={20} /> Urgence
                  </button>
                </div>
              </form>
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
              <p>Choisissez un patient dans la liste pour démarrer une consultation.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
