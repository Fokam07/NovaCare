import React, { useState } from 'react';
import { 
  UserPlus, 
  Activity, 
  ClipboardCheck, 
  Search,
  Thermometer,
  Heart,
  Wind,
  Save,
  Loader2,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import api from '../../api';

const NurseDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'create' | 'vitals' | 'triage'>('create');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Create Patient Tab States
  const [createForm, setCreateForm] = useState({
    prenom: '',
    nom: '',
    dateNaissance: '',
    telephone: '',
    adresse: ''
  });

  // Vitals Tab States
  const [vitalsForm, setVitalsForm] = useState({
    patientId: '',
    temperature: '',
    pression: '',
    rythmeCardiaque: '',
    spo2: ''
  });

  // Triage Tab States
  const [triageForm, setTriageForm] = useState({
    patientId: '',
    urgenceLevel: 'STABLE',
    observations: ''
  });

  const handleCreatePatient = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!createForm.prenom || !createForm.nom || !createForm.dateNaissance) {
      setError('Les champs obligatoires doivent être remplis');
      return;
    }

    setLoading(true);

    try {
      await api.post('/nurses/patients', {
        prenom: createForm.prenom,
        nom: createForm.nom,
        dateNaissance: createForm.dateNaissance,
        telephone: createForm.telephone,
        adresse: createForm.adresse
      });

      setSuccess('Patient créé avec succès!');
      setCreateForm({ prenom: '', nom: '', dateNaissance: '', telephone: '', adresse: '' });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erreur lors de la création');
    } finally {
      setLoading(false);
    }
  };

  const handleRecordVitals = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!vitalsForm.patientId || !vitalsForm.temperature || !vitalsForm.pression || !vitalsForm.rythmeCardiaque || !vitalsForm.spo2) {
      setError('Tous les champs sont requis');
      return;
    }

    setLoading(true);

    try {
      await api.post('/nurses/vital-signs', {
        patientId: vitalsForm.patientId,
        temperature: parseFloat(vitalsForm.temperature),
        tension: vitalsForm.pression,
        rythmeCardiaque: parseInt(vitalsForm.rythmeCardiaque),
        spo2: parseInt(vitalsForm.spo2)
      });

      setSuccess('Constantes enregistrées avec succès!');
      setVitalsForm({ patientId: '', temperature: '', pression: '', rythmeCardiaque: '', spo2: '' });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erreur lors de l\'enregistrement');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTriage = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!triageForm.patientId) {
      setError('Veuillez sélectionner un patient');
      return;
    }

    setLoading(true);

    try {
      await api.post('/nurses/triage', {
        patientId: triageForm.patientId,
        urgenceLevel: triageForm.urgenceLevel,
        observations: triageForm.observations
      });

      setSuccess('Triage créé avec succès!');
      setTriageForm({ patientId: '', urgenceLevel: 'STABLE', observations: '' });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erreur lors de la création du triage');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade">
      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <button 
          onClick={() => { setActiveTab('create'); setError(''); setSuccess(''); }}
          className={`btn ${activeTab === 'create' ? 'btn-primary' : 'btn-secondary'}`}
        >
          <UserPlus size={20} /> Nouveau Patient
        </button>
        <button 
          onClick={() => { setActiveTab('vitals'); setError(''); setSuccess(''); }}
          className={`btn ${activeTab === 'vitals' ? 'btn-primary' : 'btn-secondary'}`}
        >
          <Activity size={20} /> Prise de Constantes
        </button>
        <button 
          onClick={() => { setActiveTab('triage'); setError(''); setSuccess(''); }}
          className={`btn ${activeTab === 'triage' ? 'btn-primary' : 'btn-secondary'}`}
        >
          <ClipboardCheck size={20} /> Triage & Urgence
        </button>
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

      {success && (
        <div style={{
          background: 'rgba(34, 197, 94, 0.1)',
          borderLeft: '4px solid var(--success)',
          padding: '1rem',
          borderRadius: '8px',
          marginBottom: '1.5rem',
          color: '#86efac',
          display: 'flex',
          gap: '12px'
        }}>
          <CheckCircle2 size={20} style={{ flexShrink: 0 }} />
          {success}
        </div>
      )}

      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        {activeTab === 'create' && (
          <section className="animate-fade">
            <h2 style={{ marginBottom: '1.5rem' }}>Enregistrer un Nouveau Patient</h2>
            <form onSubmit={handleCreatePatient} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div className="input-group">
                <label className="input-label">Nom *</label>
                <input 
                  type="text" 
                  placeholder="Dupont"
                  value={createForm.nom}
                  onChange={(e) => setCreateForm({ ...createForm, nom: e.target.value })}
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">Prénom *</label>
                <input 
                  type="text" 
                  placeholder="Jean"
                  value={createForm.prenom}
                  onChange={(e) => setCreateForm({ ...createForm, prenom: e.target.value })}
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">Date de Naissance *</label>
                <input 
                  type="date"
                  value={createForm.dateNaissance}
                  onChange={(e) => setCreateForm({ ...createForm, dateNaissance: e.target.value })}
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">Numéro de Téléphone</label>
                <input 
                  type="tel" 
                  placeholder="+237 ..."
                  value={createForm.telephone}
                  onChange={(e) => setCreateForm({ ...createForm, telephone: e.target.value })}
                />
              </div>
              <div className="input-group" style={{ gridColumn: 'span 2' }}>
                <label className="input-label">Adresse</label>
                <input 
                  type="text" 
                  placeholder="Adresse complète"
                  value={createForm.adresse}
                  onChange={(e) => setCreateForm({ ...createForm, adresse: e.target.value })}
                />
              </div>
              <div style={{ gridColumn: 'span 2', marginTop: '1rem' }}>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ width: '100%' }}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin" size={18} /> Création...
                    </>
                  ) : (
                    <>
                      <UserPlus size={18} /> Créer le Dossier Médical
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        )}

        {activeTab === 'vitals' && (
          <section className="animate-fade">
            <h2 style={{ marginBottom: '1.5rem' }}>Saisie des Constantes</h2>
            <form onSubmit={handleRecordVitals} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
              <div className="input-group" style={{ gridColumn: 'span 2' }}>
                <label className="input-label">Sélectionner le patient *</label>
                <input 
                  type="text" 
                  placeholder="ID du patient"
                  value={vitalsForm.patientId}
                  onChange={(e) => setVitalsForm({ ...vitalsForm, patientId: e.target.value })}
                  required
                />
              </div>

              <div className="input-group">
                <label className="input-label"><Thermometer size={14} /> Température (°C) *</label>
                <input 
                  type="number" 
                  step="0.1" 
                  placeholder="37.5"
                  value={vitalsForm.temperature}
                  onChange={(e) => setVitalsForm({ ...vitalsForm, temperature: e.target.value })}
                  required
                />
              </div>

              <div className="input-group">
                <label className="input-label"><Heart size={14} /> Tension (mmHg) *</label>
                <input 
                  type="text" 
                  placeholder="120/80"
                  value={vitalsForm.pression}
                  onChange={(e) => setVitalsForm({ ...vitalsForm, pression: e.target.value })}
                  required
                />
              </div>

              <div className="input-group">
                <label className="input-label"><Activity size={14} /> Pouls (BPM) *</label>
                <input 
                  type="number" 
                  placeholder="75"
                  value={vitalsForm.rythmeCardiaque}
                  onChange={(e) => setVitalsForm({ ...vitalsForm, rythmeCardiaque: e.target.value })}
                  required
                />
              </div>

              <div className="input-group">
                <label className="input-label"><Wind size={14} /> Saturation O2 (%) *</label>
                <input 
                  type="number" 
                  placeholder="98"
                  value={vitalsForm.spo2}
                  onChange={(e) => setVitalsForm({ ...vitalsForm, spo2: e.target.value })}
                  required
                />
              </div>

              <div style={{ gridColumn: 'span 2', marginTop: '1rem' }}>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={loading}
                  style={{ width: '100%' }}
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin" size={18} /> Enregistrement...
                    </>
                  ) : (
                    <>
                      <Save size={18} /> Enregistrer les Constantes
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        )}

        {activeTab === 'triage' && (
          <section className="animate-fade">
            <h2 style={{ marginBottom: '1.5rem' }}>Évaluation du Triage</h2>
            <form onSubmit={handleCreateTriage} style={{ display: 'grid', gap: '1.5rem' }}>
              <div className="input-group">
                <label className="input-label">Sélectionner le Patient *</label>
                <input 
                  type="text" 
                  placeholder="ID du patient"
                  value={triageForm.patientId}
                  onChange={(e) => setTriageForm({ ...triageForm, patientId: e.target.value })}
                  required
                />
              </div>

              <div className="input-group">
                <label className="input-label">Niveau d'Urgence</label>
                <select 
                  value={triageForm.urgenceLevel}
                  onChange={(e) => setTriageForm({ ...triageForm, urgenceLevel: e.target.value })}
                  style={{ 
                    width: '100%', 
                    padding: '14px', 
                    background: 'rgba(15, 23, 42, 0.6)', 
                    border: '1px solid var(--glass-border)',
                    borderRadius: '12px',
                    color: 'white',
                    cursor: 'pointer'
                  }}
                >
                  <option value="STABLE">CODE VERT (Stable)</option>
                  <option value="URGENT">CODE JAUNE (Urgent)</option>
                  <option value="CRITICAL">CODE ORANGE/ROUGE (Critique)</option>
                </select>
              </div>

              <div className="input-group">
                <label className="input-label">Symptômes & Notes</label>
                <textarea 
                  value={triageForm.observations}
                  onChange={(e) => setTriageForm({ ...triageForm, observations: e.target.value })}
                  style={{ 
                    width: '100%', 
                    padding: '14px', 
                    background: 'rgba(15, 23, 42, 0.6)', 
                    border: '1px solid var(--glass-border)',
                    borderRadius: '12px',
                    color: 'white',
                    minHeight: '120px'
                  }} 
                  placeholder="Détails des symptômes observés..."
                ></textarea>
              </div>

              <div style={{ marginTop: '1rem' }}>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={loading}
                  style={{ width: '100%' }}
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin" size={18} /> Création...
                    </>
                  ) : (
                    <>
                      <ClipboardCheck size={18} /> Créer le Triage
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        )}
      </div>
    </div>
  );
};

export default NurseDashboard;
