import React, { useState } from 'react';
import { Activity, Plus, Save, AlertCircle, Thermometer, Wind, Heart, AlertTriangle, Droplets, Zap } from 'lucide-react';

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
    alert('✅ Signes vitaux enregistrés avec succès !');
  };

  const getSeverityColor = (level: string) => {
    const colors: Record<string, { bg: string, text: string, icon: string }> = {
      'STABLE': { bg: '#22c55e20', text: '#86efac', icon: '✅' },
      'URGENT': { bg: '#f59e0b20', text: '#fbbf24', icon: '⚠️' },
      'CRITIQUE': { bg: '#ef444420', text: '#fca5a5', icon: '🚨' }
    };
    return colors[level];
  };

  return (
    <div className="animate-fade" style={{ padding: '2rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '0.5rem' }}>
          <Activity size={32} style={{ color: 'var(--danger)' }} />
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-main)' }}>🚑 Saisie des Signes Vitaux (Triage)</h1>
        </div>
        <p style={{ color: 'var(--text-muted)' }}>Enregistrez les paramètres vitaux pour une évaluation rapide du patient</p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        {/* Left Column: Form Inputs */}
        <div>
          <div className="glass-panel" style={{ padding: '2rem' }}>
            {/* Patient Selection */}
            <div className="input-group" style={{ marginBottom: '1.5rem' }}>
              <label className="input-label">👤 Sélectionner le Patient</label>
              <select className="input" style={{ 
                width: '100%', 
                padding: '14px', 
                background: 'var(--glass)', 
                border: '1px solid var(--glass-border)', 
                borderRadius: '12px',
                color: 'white',
                appearance: 'none'
              }}>
                <option>Sélectionnez un patient...</option>
                <option>Jean Dupont (#001)</option>
                <option>Marie Lambert (#002)</option>
                <option>Pierre Richard (#003)</option>
              </select>
            </div>

            {/* Vital Signs Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
              <div className="input-group">
                <label className="input-label">🌡️ Température (°C)</label>
                <div className="input-wrapper">
                  <Thermometer className="input-icon" size={20} />
                  <input 
                    type="number" 
                    step="0.1" 
                    placeholder="37.0"
                    value={formData.temperature}
                    onChange={(e) => setFormData({...formData, temperature: e.target.value})}
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">❤️ Fréquence Cardiaque (BPM)</label>
                <div className="input-wrapper">
                  <Heart className="input-icon" size={20} />
                  <input 
                    type="number" 
                    placeholder="75"
                    value={formData.rythme}
                    onChange={(e) => setFormData({...formData, rythme: e.target.value})}
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">💨 Oxygène (SpO2 %)</label>
                <div className="input-wrapper">
                  <Wind className="input-icon" size={20} />
                  <input 
                    type="number" 
                    placeholder="98"
                    value={formData.spo2}
                    onChange={(e) => setFormData({...formData, spo2: e.target.value})}
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">🩸 Tension Artérielle</label>
                <div className="input-wrapper">
                  <Droplets className="input-icon" size={20} />
                  <input 
                    type="text" 
                    placeholder="120/80"
                    value={formData.pression}
                    onChange={(e) => setFormData({...formData, pression: e.target.value})}
                  />
                </div>
              </div>
            </div>

            {/* Notes */}
            <div className="input-group" style={{ marginBottom: '2rem' }}>
              <label className="input-label">📝 Notes d'observation</label>
              <textarea 
                style={{
                  width: '100%',
                  padding: '14px',
                  background: 'var(--glass)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '12px',
                  color: 'white',
                  minHeight: '100px',
                  fontFamily: 'inherit'
                }}
                placeholder="Observations particulières..."
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
              ></textarea>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '14px' }}>
              <Save size={18} /> Enregistrer le Triage
            </button>
          </div>
        </div>

        {/* Right Column: Severity Selection & Info */}
        <div>
          {/* Severity Selection */}
          <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
            <label className="input-label" style={{ marginBottom: '1.5rem', display: 'block' }}>🚨 Niveau d'Urgence</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {['STABLE', 'URGENT', 'CRITIQUE'].map((level) => {
                const style = getSeverityColor(level);
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setFormData({...formData, gravite: level})}
                    style={{
                      padding: '1rem',
                      borderRadius: '12px',
                      border: formData.gravite === level ? '2px solid' + style.text : '1px solid var(--glass-border)',
                      background: formData.gravite === level ? style.bg : 'rgba(15, 23, 42, 0.4)',
                      color: style.text,
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'all 0.3s',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem',
                      fontSize: '1.1rem'
                    }}
                  >
                    <span style={{ fontSize: '1.5rem' }}>{style.icon}</span>
                    {level}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Safety Alert */}
          <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid var(--warning)', background: 'rgba(245, 158, 11, 0.05)' }}>
            <div style={{ display: 'flex', gap: '12px' }}>
              <AlertCircle style={{ color: 'var(--warning)', flexShrink: 0 }} size={20} />
              <div>
                <h4 style={{ color: 'var(--warning)', marginBottom: '0.5rem', fontWeight: '600' }}>⚠️ Rappel Sécurité</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                  • Toute valeur <strong>critique</strong> déclenchera une notification immédiate<br/>
                  • Température &gt; 39°C ou &lt; 35°C = CRITIQUE<br/>
                  • FC &gt; 120 ou &lt; 50 = URGENT<br/>
                  • SpO2 &lt; 95% = CRITIQUE
                </p>
              </div>
            </div>
          </div>

          {/* Reference Values */}
          <div className="glass-panel" style={{ padding: '1.5rem', marginTop: '1rem', borderLeft: '4px solid var(--sky-blue)' }}>
            <h4 style={{ color: 'var(--sky-blue)', marginBottom: '1rem', fontWeight: '600' }}>📊 Valeurs de Référence</h4>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div>🌡️ Température: <strong>36.5-37.5°C</strong></div>
              <div>❤️ Fréquence Cardiaque: <strong>60-100 BPM</strong></div>
              <div>💨 SpO2: <strong>&gt;95%</strong></div>
              <div>🩸 Tension: <strong>120/80 mmHg</strong></div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Triage;
