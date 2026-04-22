import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Stethoscope, 
  ArrowLeft, 
  Save, 
  Plus, 
  Trash2, 
  Loader2,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import api from '../api';

interface Prescription {
  medicament: string;
  dosage: string;
  duree: string;
}

const ConsultationDetails: React.FC = () => {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [consultationStatus, setConsultationStatus] = useState<'PREVUE' | 'EN_COURS' | 'COMPLETEE'>('PREVUE');
  
  const [formData, setFormData] = useState({
    diagnostic: '',
    observations: '',
    motif: ''
  });

  const [prescriptions, setPrescriptions] = useState<Prescription[]>([
    { medicament: '', dosage: '', duree: '' }
  ]);

  const [patient, setPatient] = useState<any>(null);

  useEffect(() => {
    fetchPatientData();
  }, [patientId]);

  const fetchPatientData = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/patients/${patientId}`);
      setPatient(response.data);
    } catch (error) {
      console.error('Error fetching patient:', error);
      // Fallback demo data
      setPatient({
        id: patientId,
        prenom: 'Jean',
        nom: 'Dupont',
        age: 45,
        dateNaissance: '1981-05-12'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handlePrescriptionChange = (
    index: number,
    field: 'medicament' | 'dosage' | 'duree',
    value: string
  ) => {
    const newPrescriptions = [...prescriptions];
    newPrescriptions[index][field] = value;
    setPrescriptions(newPrescriptions);
  };

  const addPrescription = () => {
    setPrescriptions([...prescriptions, { medicament: '', dosage: '', duree: '' }]);
  };

  const removePrescription = (index: number) => {
    setPrescriptions(prescriptions.filter((_, i) => i !== index));
  };

  const handleStartConsultation = async () => {
    if (!formData.motif.trim()) {
      setError('Le motif de la consultation est requis');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      await api.post('/consultations/start', {
        patientId,
        motif: formData.motif
      });

      setConsultationStatus('EN_COURS');
      setSuccess('Consultation démarrée avec succès!');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erreur lors du démarrage de la consultation');
    } finally {
      setSaving(false);
    }
  };

  const handleEndConsultation = async () => {
    if (!formData.diagnostic.trim()) {
      setError('Le diagnostic est requis pour terminer la consultation');
      return;
    }

    if (prescriptions.some(p => p.medicament.trim())) {
      if (!prescriptions.every(p => p.medicament.trim() === '' || (p.dosage.trim() && p.duree.trim()))) {
        setError('Complétez toutes les prescriptions ou supprimez les vides');
        return;
      }
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      // End consultation
      await api.post('/consultations/end', {
        patientId,
        diagnostic: formData.diagnostic,
        observations: formData.observations
      });

      // Add prescriptions if any
      if (prescriptions.some(p => p.medicament.trim())) {
        for (const prescription of prescriptions) {
          if (prescription.medicament.trim()) {
            await api.post('/consultations/add-prescription', {
              patientId,
              medicament: prescription.medicament,
              dosage: prescription.dosage,
              duree: prescription.duree
            });
          }
        }
      }

      setConsultationStatus('COMPLETEE');
      setSuccess('Consultation terminée avec succès!');
      setTimeout(() => navigate('/consultations'), 1500);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erreur lors de la fermeture de la consultation');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '4rem', textAlign: 'center' }}>
        <Loader2 className="animate-spin" size={40} style={{ margin: '0 auto' }} />
        <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>Chargement...</p>
      </div>
    );
  }

  return (
    <div className="animate-fade">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '2rem' }}>
        <button
          onClick={() => navigate(-1)}
          className="btn btn-secondary"
          style={{ padding: '8px', minWidth: 'auto' }}
        >
          <ArrowLeft size={20} />
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Stethoscope size={32} color="var(--sky-blue)" />
          <div>
            <h1 style={{ fontSize: '1.8rem', margin: 0 }}>
              Consultation : {patient?.prenom} {patient?.nom}
            </h1>
            <p style={{ color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
              Patient #{patientId}
            </p>
          </div>
        </div>
      </div>

      {/* Status Badge */}
      <div style={{ marginBottom: '2rem', display: 'flex', gap: '1rem' }}>
        <div
          style={{
            padding: '8px 16px',
            borderRadius: '12px',
            background: 'rgba(15, 23, 42, 0.4)',
            border: `1px solid ${
              consultationStatus === 'COMPLETEE' ? 'var(--success)' :
              consultationStatus === 'EN_COURS' ? 'var(--sky-blue)' :
              'var(--warning)'
            }`,
            color: consultationStatus === 'COMPLETEE' ? 'var(--success)' :
              consultationStatus === 'EN_COURS' ? 'var(--sky-blue)' :
              'var(--warning)',
            fontWeight: 600,
            fontSize: '0.9rem'
          }}
        >
          {consultationStatus === 'PREVUE' && '📋 En Attente'}
          {consultationStatus === 'EN_COURS' && '⏱️ En Cours'}
          {consultationStatus === 'COMPLETEE' && '✅ Terminée'}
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
          alignItems: 'center',
          gap: '12px'
        }}>
          <AlertCircle size={20} />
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
          color: '#86efac',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <CheckCircle2 size={20} />
          {success}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        {/* Left: Motif & Diagnostic */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '1.5rem' }}>Détails Médicaux</h2>

          {consultationStatus === 'PREVUE' && (
            <div className="input-group">
              <label className="input-label">Motif de Consultation</label>
              <textarea
                name="motif"
                placeholder="Raison de la visite..."
                value={formData.motif}
                onChange={handleFormChange}
                style={{
                  width: '100%',
                  padding: '14px',
                  background: 'rgba(15, 23, 42, 0.6)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '12px',
                  color: 'white',
                  minHeight: '100px'
                }}
              />
            </div>
          )}

          {consultationStatus !== 'PREVUE' && (
            <>
              <div className="input-group">
                <label className="input-label">Motif (Non modifiable)</label>
                <input
                  type="text"
                  value={formData.motif}
                  disabled
                  style={{
                    width: '100%',
                    padding: '12px',
                    background: 'rgba(15, 23, 42, 0.4)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '12px',
                    color: 'var(--text-muted)'
                  }}
                />
              </div>

              <div className="input-group">
                <label className="input-label">Diagnostic & Observations</label>
                <textarea
                  name="diagnostic"
                  placeholder="Résultats de l'examen clinique..."
                  value={formData.diagnostic}
                  onChange={handleFormChange}
                  style={{
                    width: '100%',
                    padding: '14px',
                    background: 'rgba(15, 23, 42, 0.6)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '12px',
                    color: 'white',
                    minHeight: '120px'
                  }}
                />
              </div>

              <div className="input-group">
                <label className="input-label">Notes Supplémentaires</label>
                <textarea
                  name="observations"
                  placeholder="Observations additionnelles..."
                  value={formData.observations}
                  onChange={handleFormChange}
                  style={{
                    width: '100%',
                    padding: '14px',
                    background: 'rgba(15, 23, 42, 0.6)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '12px',
                    color: 'white',
                    minHeight: '80px'
                  }}
                />
              </div>
            </>
          )}
        </div>

        {/* Right: Prescriptions */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.2rem' }}>Prescriptions Médicales</h2>
            {consultationStatus !== 'PREVUE' && (
              <button
                onClick={addPrescription}
                className="btn btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              >
                <Plus size={16} /> Ajouter
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {prescriptions.map((prescription, index) => (
              <div key={index} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '0.75rem', alignItems: 'flex-end' }}>
                <div className="input-group" style={{ margin: 0 }}>
                  <label className="input-label" style={{ fontSize: '0.75rem' }}>Médicament</label>
                  <input
                    type="text"
                    placeholder="Nom du médicament"
                    value={prescription.medicament}
                    onChange={(e) => handlePrescriptionChange(index, 'medicament', e.target.value)}
                    disabled={consultationStatus === 'PREVUE'}
                    style={{
                      width: '100%',
                      padding: '10px',
                      background: 'rgba(15, 23, 42, 0.6)',
                      border: '1px solid var(--glass-border)',
                      borderRadius: '8px',
                      color: 'white'
                    }}
                  />
                </div>
                <div className="input-group" style={{ margin: 0 }}>
                  <label className="input-label" style={{ fontSize: '0.75rem' }}>Dosage</label>
                  <input
                    type="text"
                    placeholder="500mg"
                    value={prescription.dosage}
                    onChange={(e) => handlePrescriptionChange(index, 'dosage', e.target.value)}
                    disabled={consultationStatus === 'PREVUE'}
                    style={{
                      width: '100%',
                      padding: '10px',
                      background: 'rgba(15, 23, 42, 0.6)',
                      border: '1px solid var(--glass-border)',
                      borderRadius: '8px',
                      color: 'white'
                    }}
                  />
                </div>
                <div className="input-group" style={{ margin: 0 }}>
                  <label className="input-label" style={{ fontSize: '0.75rem' }}>Durée</label>
                  <input
                    type="text"
                    placeholder="7 jours"
                    value={prescription.duree}
                    onChange={(e) => handlePrescriptionChange(index, 'duree', e.target.value)}
                    disabled={consultationStatus === 'PREVUE'}
                    style={{
                      width: '100%',
                      padding: '10px',
                      background: 'rgba(15, 23, 42, 0.6)',
                      border: '1px solid var(--glass-border)',
                      borderRadius: '8px',
                      color: 'white'
                    }}
                  />
                </div>
                {consultationStatus !== 'PREVUE' && (
                  <button
                    onClick={() => removePrescription(index)}
                    className="btn btn-secondary"
                    style={{ padding: '6px', minWidth: 'auto', color: '#fca5a5' }}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', justifyContent: 'flex-end' }}>
        {consultationStatus === 'PREVUE' && (
          <button
            onClick={handleStartConsultation}
            className="btn btn-primary"
            disabled={saving}
            style={{ padding: '12px 24px' }}
          >
            {saving ? (
              <>
                <Loader2 className="animate-spin" size={20} /> En cours...
              </>
            ) : (
              <>
                <CheckCircle2 size={20} /> Démarrer Consultation
              </>
            )}
          </button>
        )}

        {consultationStatus === 'EN_COURS' && (
          <button
            onClick={handleEndConsultation}
            className="btn btn-primary"
            disabled={saving}
            style={{ padding: '12px 24px' }}
          >
            {saving ? (
              <>
                <Loader2 className="animate-spin" size={20} /> Enregistrement...
              </>
            ) : (
              <>
                <Save size={20} /> Terminer Consultation
              </>
            )}
          </button>
        )}

        {consultationStatus === 'COMPLETEE' && (
          <div style={{ color: 'var(--text-muted)' }}>
            ✅ Consultation terminée
          </div>
        )}
      </div>
    </div>
  );
};

export default ConsultationDetails;
