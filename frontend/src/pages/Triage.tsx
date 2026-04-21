import React, { useState } from 'react';
import { Activity, Plus, Save, AlertCircle, Thermometer, Wind, Heart } from 'lucide-react';

const Triage: React.FC = () => {
  const [formData, setFormData] = useState({
    patientId: '',
    temperature: '',
    pression: '',
    rythme: '',
    spo2: '',
    gravite: 'STABLE',
    notes: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Signes vitaux enregistrés avec succès !');
  };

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
