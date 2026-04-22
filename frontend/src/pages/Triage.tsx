import React, { useState, useEffect } from 'react';
import { Activity, Plus, Save, AlertCircle, Thermometer, Wind, Heart, Loader2, AlertTriangle } from 'lucide-react';
import api from '../api';

const Triage: React.FC = () => {
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    patientId: '',
    temperature: '',
    pression: '',
    rythmeCardiaque: '',
    spo2: '',
    gravite: 'STABLE',
    notes: ''
  });

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const response = await api.get('/nurses/patients');
      setPatients(response.data || []);
    } catch (error) {
      console.error('Error fetching patients:', error);
      // Fallback demo
      setPatients([
        { id: '1', prenom: 'Jean', nom: 'Dupont' },
        { id: '2', prenom: 'Marie', nom: 'Lambert' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.patientId) {
      setError('Veuillez sélectionner un patient');
      return;
    }

    if (!formData.temperature || !formData.pression || !formData.rythmeCardiaque || !formData.spo2) {
      setError('Tous les signes vitaux sont requis');
      return;
    }

    setSaving(true);

    try {
      // Record vital signs
      await api.post('/nurses/vital-signs', {
        patientId: formData.patientId,
        temperature: parseFloat(formData.temperature),
        tension: formData.pression,
        rythmeCardiaque: parseInt(formData.rythmeCardiaque),
        spo2: parseInt(formData.spo2)
      });

      // Create triage
      await api.post('/nurses/triage', {
        patientId: formData.patientId,
        urgenceLevel: formData.gravite,
        observations: formData.notes
      });

      setSuccess('Signes vitaux et triage enregistrés avec succès!');
      setFormData({
        patientId: '',
        temperature: '',
        pression: '',
        rythmeCardiaque: '',
        spo2: '',
        gravite: 'STABLE',
        notes: ''
      });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erreur lors de l\'enregistrement');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-fade">
      <div style={{ maxWidth: '800px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '2rem' }}>
          <Activity size={32} color="var(--danger)" />
          <h1 style={{ fontSize: '1.8rem' }}>Saisie des Signes Vitaux (Triage)</h1>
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
            gap: '12px',
            alignItems: 'flex-start'
          }}>
            <AlertTriangle size={20} style={{ marginTop: '2px', flexShrink: 0 }} />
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
            ✅ {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: '2rem' }}>
          <div className="input-group">
            <label className="input-label">Sélectionner le Patient *</label>
            <select 
              value={formData.patientId}
              onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
              className="input" 
              style={{ 
                width: '100%', 
                padding: '14px', 
                background: 'rgba(15, 23, 42, 0.6)', 
                border: '1px solid var(--glass-border)', 
                borderRadius: '12px',
                color: 'white',
                appearance: 'none'
              }}
              required
            >
              <option value="">-- Sélectionnez un patient --</option>
              {patients.map(p => (
                <option key={p.id} value={p.id}>
                  {p.prenom} {p.nom} (#{p.id})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginTop: '1.5rem' }}>
            <div className="input-group">
              <label className="input-label">Température (°C) *</label>
              <div className="input-wrapper">
                <Thermometer className="input-icon" size={20} />
                <input 
                  type="number" 
                  step="0.1" 
                  placeholder="37.0"
                  value={formData.temperature}
                  onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Fréquence Cardiaque (BPM) *</label>
              <div className="input-wrapper">
                <Heart className="input-icon" size={20} />
                <input 
                  type="number" 
                  placeholder="75"
                  value={formData.rythmeCardiaque}
                  onChange={(e) => setFormData({ ...formData, rythmeCardiaque: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Oxygène (SpO2 %) *</label>
              <div className="input-wrapper">
                <Wind className="input-icon" size={20} />
                <input 
                  type="number" 
                  placeholder="98"
                  value={formData.spo2}
                  onChange={(e) => setFormData({ ...formData, spo2: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Tension Artérielle (mmHg) *</label>
              <input 
                type="text" 
                placeholder="120/80"
                value={formData.pression}
                onChange={(e) => setFormData({ ...formData, pression: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="input-group" style={{ marginTop: '1.5rem' }}>
            <label className="input-label">Niveau d'Urgence</label>
            <div style={{ display: 'flex', gap: '1rem' }}>
              {['STABLE', 'URGENT', 'CRITIQUE'].map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setFormData({...formData, gravite: level})}
                  style={{
                    flex: 1,
                    padding: '12px',
                    borderRadius: '10px',
                    border: '1px solid var(--glass-border)',
                    background: formData.gravite === level ? 
                      (level === 'CRITIQUE' ? 'var(--danger)' : level === 'URGENT' ? 'var(--warning)' : 'var(--success)') : 
                      'var(--glass)',
                    color: formData.gravite === level ? 'white' : 'var(--text-muted)',
                    fontWeight: '600',
                    transition: 'all 0.2s',
                    cursor: 'pointer'
                  }}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div className="input-group" style={{ marginTop: '1.5rem' }}>
            <label className="input-label">Notes d'observation</label>
            <textarea 
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              style={{
                width: '100%',
                padding: '14px',
                background: 'rgba(15, 23, 42, 0.6)',
                border: '1px solid var(--glass-border)',
                borderRadius: '12px',
                color: 'white',
                minHeight: '100px',
                fontFamily: 'inherit'
              }}
              placeholder="Observations particulières..."
            ></textarea>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem', gap: '1rem' }}>
            <button type="reset" className="btn btn-secondary">
              Réinitialiser
            </button>
            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ padding: '14px 32px' }}
              disabled={saving}
            >
              {saving ? (
                <>
                  <Loader2 className="animate-spin" size={18} /> Enregistrement...
                </>
              ) : (
                <>
                  <Save size={18} /> Enregistrer le Triage
                </>
              )}
            </button>
          </div>
        </form>

        <div className="glass-panel" style={{ marginTop: '2rem', padding: '1.5rem', borderLeft: '4px solid var(--warning)' }}>
          <div style={{ display: 'flex', gap: '12px' }}>
            <AlertCircle color="var(--warning)" style={{ flexShrink: 0 }} />
            <div>
              <h4 style={{ color: 'var(--warning)', marginBottom: '4px' }}>Rappel Sécurité</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                Toute valeur critique (Temp &gt; 39°C, FC &gt; 120, SpO2 &lt; 90%, TA &gt; 180/110) déclenchera une alerte immédiate.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Triage;

  return (
    <div className="animate-fade">
      <div style={{ maxWidth: '800px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '2rem' }}>
          <Activity size={32} color="var(--danger)" />
          <h1 style={{ fontSize: '1.8rem' }}>Saisie des Signes Vitaux (Triage)</h1>
        </div>

        <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: '2rem' }}>
          <div className="input-group">
            <label className="input-label">Sélectionner le Patient</label>
            <select className="input" style={{ 
              width: '100%', 
              padding: '14px', 
              background: 'rgba(15, 23, 42, 0.6)', 
              border: '1px solid var(--glass-border)', 
              borderRadius: '12px',
              color: 'white',
              appearance: 'none'
            }}>
              <option>Sélectionnez un patient...</option>
              <option>Jean Dupont (#001)</option>
              <option>Marie Lambert (#002)</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginTop: '1.5rem' }}>
            <div className="input-group">
              <label className="input-label">Température (°C)</label>
              <div className="input-wrapper">
                <Thermometer className="input-icon" size={20} />
                <input type="number" step="0.1" placeholder="37.0" />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Fréquence Cardiaque (BPM)</label>
              <div className="input-wrapper">
                <Heart className="input-icon" size={20} />
                <input type="number" placeholder="75" />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Oxygène (SpO2 %)</label>
              <div className="input-wrapper">
                <Wind className="input-icon" size={20} />
                <input type="number" placeholder="98" />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Tension Artérielle</label>
              <div className="input-wrapper">
                <Activity className="input-icon" size={20} />
                <input type="text" placeholder="120/80" />
              </div>
            </div>
          </div>

          <div className="input-group" style={{ marginTop: '1.5rem' }}>
            <label className="input-label">Niveau d'Urgence</label>
            <div style={{ display: 'flex', gap: '1rem' }}>
              {['STABLE', 'URGENT', 'CRITIQUE'].map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setFormData({...formData, gravite: level})}
                  style={{
                    flex: 1,
                    padding: '12px',
                    borderRadius: '10px',
                    border: '1px solid var(--glass-border)',
                    background: formData.gravite === level ? 
                      (level === 'CRITIQUE' ? 'var(--danger)' : level === 'URGENT' ? 'var(--warning)' : 'var(--success)') : 
                      'var(--glass)',
                    color: formData.gravite === level ? 'white' : 'var(--text-muted)',
                    fontWeight: '600',
                    transition: 'all 0.2s'
                  }}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div className="input-group" style={{ marginTop: '1.5rem' }}>
            <label className="input-label">Notes d'observation</label>
            <textarea 
              style={{
                width: '100%',
                padding: '14px',
                background: 'rgba(15, 23, 42, 0.6)',
                border: '1px solid var(--glass-border)',
                borderRadius: '12px',
                color: 'white',
                minHeight: '100px',
                fontFamily: 'inherit'
              }}
              placeholder="Observations particulières..."
            ></textarea>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem' }}>
            <button type="submit" className="btn btn-primary" style={{ padding: '14px 32px' }}>
              <Save size={18} /> Enregistrer le Triage
            </button>
          </div>
        </form>

        <div className="glass-panel" style={{ marginTop: '2rem', padding: '1.5rem', borderLeft: '4px solid var(--warning)' }}>
          <div style={{ display: 'flex', gap: '12px' }}>
            <AlertCircle color="var(--warning)" />
            <div>
              <h4 style={{ color: 'var(--warning)', marginBottom: '4px' }}>Rappel Sécurité</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Toute valeur critique déclenchera une notification immédiate au médecin de garde.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Triage;
