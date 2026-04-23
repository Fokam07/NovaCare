import React, { useState, useEffect } from 'react';
import { Activity, Save, Loader2, TrendingUp, Heart, Droplets, Weight, Ruler } from 'lucide-react';
import api from '../../api';

interface Patient {
  id: string;
  nom: string;
  prenom: string;
}

interface VitalSign {
  id: string;
  poids: number;
  taille: number;
  temperature: number;
  tension: string;
  timestamp: string;
}

const NurseVitalSigns: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<string>('');
  const [vitalSigns, setVitalSigns] = useState<VitalSign[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Form data
  const [formData, setFormData] = useState({
    poids: '',
    taille: '',
    temperature: '',
    tension: '',
    tension_diastolic: ''
  });

  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    if (selectedPatient) {
      fetchVitalSigns(selectedPatient);
    }
  }, [selectedPatient]);

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const response = await api.get('/nurses/patients');
      setPatients(response.data.patients || []);
    } catch (error) {
      console.error('Error fetching patients:', error);
      setError('Impossible de charger les patients');
    } finally {
      setLoading(false);
    }
  };

  const fetchVitalSigns = async (patientId: string) => {
    try {
      const response = await api.get(`/nurses/vital-signs/patient/${patientId}`);
      setVitalSigns(response.data.vital_signs || []);
    } catch (error) {
      console.error('Error fetching vital signs:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const payload = {
        patientId: selectedPatient,
        poids: parseFloat(formData.poids),
        taille: parseFloat(formData.taille),
        temperature: parseFloat(formData.temperature),
        tension: `${formData.tension}/${formData.tension_diastolic}`
      };

      const response = await api.post('/nurses/vital-signs', payload);

      if (response.data.success) {
        setSuccess('✅ Signes vitaux enregistrés avec succès!');
        setFormData({
          poids: '',
          taille: '',
          temperature: '',
          tension: '',
          tension_diastolic: ''
        });
        // Refresh vital signs
        fetchVitalSigns(selectedPatient);
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (error: any) {
      setError('❌ Erreur: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const isValidForm = () => {
    return formData.poids && formData.taille && formData.temperature && formData.tension && formData.tension_diastolic && selectedPatient;
  };

  // Color indicators for vital signs
  const getTemperatureColor = (temp: number) => {
    if (temp < 36.5) return '#3b82f6'; // Blue - Low
    if (temp <= 37.5) return '#22c55e'; // Green - Normal
    if (temp <= 38.5) return '#f59e0b'; // Orange - High
    return '#ef4444'; // Red - Very High
  };

  const getTensionColor = (systolic: number) => {
    if (systolic < 120) return '#22c55e'; // Green - Normal
    if (systolic < 130) return '#eab308'; // Yellow - Elevated
    if (systolic < 140) return '#f59e0b'; // Orange - High
    return '#ef4444'; // Red - Very High
  };

  return (
    <div className="animate-fade" style={{ padding: '2rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
          🩺 Enregistrement Signes Vitaux
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>Suivi des paramètres vitaux des patients</p>
      </div>

      {success && (
        <div style={{
          background: 'rgba(34, 197, 94, 0.1)',
          border: '1px solid var(--success)',
          borderRadius: '12px',
          padding: '1rem',
          marginBottom: '1.5rem',
          color: 'var(--success)'
        }}>
          {success}
        </div>
      )}

      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid var(--danger)',
          borderRadius: '12px',
          padding: '1rem',
          marginBottom: '1.5rem',
          color: 'var(--danger)'
        }}>
          {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '2rem' }}>
        {/* Form Section */}
        <div className="glass-panel" style={{ padding: '2rem', height: 'fit-content' }}>
          <h2 style={{ marginBottom: '1.5rem', fontSize: '1.3rem' }}>Nouveau Relevé</h2>

          {/* Patient Selection */}
          <div className="input-group">
            <label className="input-label">Sélectionner Patient</label>
            <select
              value={selectedPatient}
              onChange={(e) => setSelectedPatient(e.target.value)}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '8px',
                background: 'var(--glass)',
                color: 'white',
                border: '1px solid var(--glass-border)',
                cursor: 'pointer'
              }}
            >
              <option value="">-- Sélectionner un patient --</option>
              {patients.map(p => (
                <option key={p.id} value={p.id}>
                  {p.prenom} {p.nom}
                </option>
              ))}
            </select>
          </div>

          {selectedPatient && (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Poids */}
              <div className="input-group">
                <label className="input-label">
                  <Weight size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                  Poids (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={formData.poids}
                  onChange={(e) => setFormData({ ...formData, poids: e.target.value })}
                  placeholder="75.5"
                  required
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '8px',
                    background: 'var(--glass)',
                    color: 'white',
                    border: '1px solid var(--glass-border)'
                  }}
                />
              </div>

              {/* Taille */}
              <div className="input-group">
                <label className="input-label">
                  <Ruler size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                  Taille (cm)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={formData.taille}
                  onChange={(e) => setFormData({ ...formData, taille: e.target.value })}
                  placeholder="180"
                  required
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '8px',
                    background: 'var(--glass)',
                    color: 'white',
                    border: '1px solid var(--glass-border)'
                  }}
                />
              </div>

              {/* Température */}
              <div className="input-group">
                <label className="input-label">
                  <Activity size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                  Température (°C)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="35"
                  max="42"
                  value={formData.temperature}
                  onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                  placeholder="37.0"
                  required
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '8px',
                    background: 'var(--glass)',
                    color: 'white',
                    border: '1px solid var(--glass-border)'
                  }}
                />
              </div>

              {/* Tension Artérielle */}
              <div className="input-group">
                <label className="input-label">
                  <Heart size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                  Tension Artérielle (mmHg)
                </label>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    type="number"
                    min="0"
                    value={formData.tension}
                    onChange={(e) => setFormData({ ...formData, tension: e.target.value })}
                    placeholder="120"
                    required
                    style={{
                      flex: 1,
                      padding: '10px',
                      borderRadius: '8px',
                      background: 'var(--glass)',
                      color: 'white',
                      border: '1px solid var(--glass-border)'
                    }}
                  />
                  <span style={{ color: 'var(--text-muted)' }}>/</span>
                  <input
                    type="number"
                    min="0"
                    value={formData.tension_diastolic}
                    onChange={(e) => setFormData({ ...formData, tension_diastolic: e.target.value })}
                    placeholder="80"
                    required
                    style={{
                      flex: 1,
                      padding: '10px',
                      borderRadius: '8px',
                      background: 'var(--glass)',
                      color: 'white',
                      border: '1px solid var(--glass-border)'
                    }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !isValidForm()}
                style={{
                  width: '100%',
                  padding: '12px',
                  background: loading || !isValidForm() ? 'var(--text-muted)' : 'linear-gradient(135deg, var(--turquoise), var(--sky-blue))',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  fontWeight: 'bold',
                  cursor: loading || !isValidForm() ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  marginTop: '1rem'
                }}
              >
                {loading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                {loading ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </form>
          )}
        </div>

        {/* Historique Section */}
        {selectedPatient && (
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={24} />
              Historique Récent
            </h2>

            {vitalSigns.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                <Activity size={40} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                <p>Aucun relevé pour ce patient</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '600px', overflowY: 'auto' }}>
                {vitalSigns.map((vital, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '1.5rem',
                      background: 'var(--glass)',
                      borderLeft: `4px solid var(--sky-blue)`,
                      borderRadius: '12px',
                      border: '1px solid var(--glass-border)'
                    }}
                  >
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                      {new Date(vital.timestamp).toLocaleString('fr-FR')}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                          Poids
                        </div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
                          {vital.poids} <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>kg</span>
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                          Taille
                        </div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
                          {vital.taille} <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>cm</span>
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                          Température
                        </div>
                        <div style={{
                          fontSize: '1.25rem',
                          fontWeight: 'bold',
                          color: getTemperatureColor(vital.temperature)
                        }}>
                          {vital.temperature} <span style={{ fontSize: '0.85rem' }}>°C</span>
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                          Tension
                        </div>
                        <div style={{
                          fontSize: '1.25rem',
                          fontWeight: 'bold',
                          color: getTensionColor(parseInt(vital.tension.split('/')[0]))
                        }}>
                          {vital.tension} <span style={{ fontSize: '0.85rem' }}>mmHg</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default NurseVitalSigns;
