import React, { useState } from 'react';
import { 
  UserPlus, 
  Activity, 
  ClipboardCheck, 
  Search,
  Thermometer,
  Heart,
  Droplets,
  Wind
} from 'lucide-react';

const NurseDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'create' | 'vitals' | 'triage'>('create');

  return (
    <div className="animate-fade">
      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <button 
          onClick={() => setActiveTab('create')}
          className={`btn ${activeTab === 'create' ? 'btn-primary' : 'btn-secondary'}`}
        >
          <UserPlus size={20} /> Nouveau Patient
        </button>
        <button 
          onClick={() => setActiveTab('vitals')}
          className={`btn ${activeTab === 'vitals' ? 'btn-primary' : 'btn-secondary'}`}
        >
          <Activity size={20} /> Prise de Constantes
        </button>
        <button 
          onClick={() => setActiveTab('triage')}
          className={`btn ${activeTab === 'triage' ? 'btn-primary' : 'btn-secondary'}`}
        >
          <ClipboardCheck size={20} /> Triage & Urgence
        </button>
      </div>

      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        {activeTab === 'create' && (
          <section className="animate-fade">
            <h2 style={{ marginBottom: '1.5rem' }}>Enregistrer un Nouveau Patient</h2>
            <form style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div className="input-group">
                <label className="input-label">Nom</label>
                <div className="input-wrapper">
                  <input type="text" placeholder="Entrez le nom" />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Prénom</label>
                <div className="input-wrapper">
                  <input type="text" placeholder="Entrez le prénom" />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Date de Naissance</label>
                <div className="input-wrapper">
                  <input type="date" />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Numéro de Téléphone</label>
                <div className="input-wrapper">
                  <input type="tel" placeholder="+237 ..." />
                </div>
              </div>
              <div className="input-group" style={{ gridColumn: 'span 2' }}>
                <label className="input-label">Adresse</label>
                <div className="input-wrapper">
                  <input type="text" placeholder="Adresse complète" />
                </div>
              </div>
              <div style={{ gridColumn: 'span 2', marginTop: '1rem' }}>
                <button type="button" className="btn btn-primary" style={{ width: '100%' }}>
                  Créer le Dossier Medical
                </button>
              </div>
            </form>
          </section>
        )}

        {activeTab === 'vitals' && (
          <section className="animate-fade">
            <h2 style={{ marginBottom: '1.5rem' }}>Saisie des Constantes</h2>
            <div className="input-group" style={{ maxWidth: '400px', marginBottom: '2rem' }}>
              <label className="input-label">Rechercher le patient</label>
              <div className="input-wrapper">
                <Search className="input-icon" size={20} />
                <input type="text" placeholder="Nom ou ID du patient..." />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
              <div className="input-group">
                <label className="input-label"><Thermometer size={14} /> Température (°C)</label>
                <input type="number" step="0.1" placeholder="37.5" />
              </div>
              <div className="input-group">
                <label className="input-label"><Heart size={14} /> Tension (mmHg)</label>
                <input type="text" placeholder="120/80" />
              </div>
              <div className="input-group">
                <label className="input-label"><Activity size={14} /> Pouls (BPM)</label>
                <input type="number" placeholder="75" />
              </div>
              <div className="input-group">
                <label className="input-label"><Wind size={14} /> Saturation O2 (%)</label>
                <input type="number" placeholder="98" />
              </div>
            </div>
            
            <div style={{ marginTop: '2rem' }}>
              <button type="button" className="btn btn-primary">
                Enregistrer les constantes
              </button>
            </div>
          </section>
        )}

        {activeTab === 'triage' && (
          <section className="animate-fade">
            <h2 style={{ marginBottom: '1.5rem' }}>Évaluation du Triage</h2>
            <div className="input-group">
              <label className="input-label">Niveau d'Urgence</label>
              <select style={{ 
                width: '100%', 
                padding: '14px', 
                background: 'var(--bg-dark)', 
                border: '1px solid var(--glass-border)',
                borderRadius: '12px',
                color: 'var(--text-main)'
              }}>
                <option value="1" style={{ background: '#7f1d1d' }}>CODE ROUGE (Immédiat)</option>
                <option value="2" style={{ background: '#9a3412' }}>CODE ORANGE (Très Urgent)</option>
                <option value="3" style={{ background: '#854d0e' }}>CODE JAUNE (Urgent)</option>
                <option value="4" style={{ background: '#14532d' }}>CODE VERT (Stable)</option>
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Symptômes & Notes</label>
              <textarea style={{ 
                width: '100%', 
                padding: '14px', 
                background: 'var(--bg-dark)', 
                border: '1px solid var(--glass-border)',
                borderRadius: '12px',
                color: 'var(--text-main)',
                minHeight: '120px'
              }} placeholder="Détails des symptômes observés..."></textarea>
            </div>
            <div style={{ marginTop: '1rem' }}>
              <button type="button" className="btn btn-primary">
                Assigner à une file d'attente
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default NurseDashboard;
