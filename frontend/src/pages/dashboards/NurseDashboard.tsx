import React, { useState } from 'react';
import { 
  Activity, 
  ClipboardCheck, 
  Search,
  Thermometer,
  Heart,
  TrendingUp,
  Users,
  Clock
} from 'lucide-react';
import NurseVitalSigns from '../dashboards/NurseVitalSigns';

const NurseDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'vitals' | 'triage' | 'workload'>('vitals');

  const workloadData = [
    { id: 'PAT-001', name: 'Jean Dupont', status: 'Stable', lastVitals: '10 min' },
    { id: 'PAT-002', name: 'Marie Curie', status: 'À surveiller', lastVitals: '2h 30m' },
    { id: 'PAT-003', name: 'Paul Atreides', status: 'Stable', lastVitals: '5 min' },
  ];

  return (
    <div className="animate-fade">
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
          👩‍⚕️ Dashboard Infirmier
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>Suivi des patients et enregistrement des signes vitaux</p>
      </div>

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        {[
          { id: 'vitals', icon: Activity, label: 'Signes Vitaux' },
          { id: 'triage', icon: ClipboardCheck, label: 'Triage' },
          { id: 'workload', icon: Users, label: 'Ma Charge' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            style={{
              padding: '10px 20px',
              background: activeTab === tab.id ? 'linear-gradient(135deg, var(--sky-blue), var(--brand-blue))' : 'var(--glass)',
              color: 'white',
              border: '1px solid var(--glass-border)',
              borderRadius: '12px',
              cursor: 'pointer',
              fontWeight: 600,
              transition: 'all 0.3s',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.95rem'
            }}
          >
            <tab.icon size={18} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'vitals' && (
        <NurseVitalSigns />
      )}

      {activeTab === 'triage' && (
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ marginBottom: '1.5rem' }}>Triage & Urgence</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Évaluation de l'urgence des patients</p>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
            {[
              { severity: 'VERT', description: 'Situations peu urgentes', color: '#22c55e', count: 5 },
              { severity: 'JAUNE', description: 'Situations urgentes', color: '#eab308', count: 2 },
              { severity: 'ORANGE', description: 'Situations très urgentes', color: '#f59e0b', count: 1 },
              { severity: 'ROUGE', description: 'Situations prioritaires', color: '#ef4444', count: 0 }
            ].map((item) => (
              <div
                key={item.severity}
                style={{
                  padding: '1.5rem',
                  background: 'var(--glass)',
                  borderLeft: `4px solid ${item.color}`,
                  borderRadius: '12px',
                  border: '1px solid var(--glass-border)'
                }}
              >
                <div style={{ fontSize: '0.85rem', color: item.color, fontWeight: 'bold', marginBottom: '0.5rem' }}>
                  CODE {item.severity}
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                  {item.count}
                </div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  {item.description}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'workload' && (
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ marginBottom: '1.5rem' }}>Ma Charge de Travail</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Patients assignés et leur statut</p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {workloadData.map((patient) => (
              <div
                key={patient.id}
                style={{
                  padding: '1.5rem',
                  background: 'var(--glass)',
                  borderRadius: '12px',
                  border: '1px solid var(--glass-border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
                    {patient.name}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    ID: {patient.id}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                      <Clock size={14} style={{ display: 'inline', marginRight: '0.25rem' }} />
                      Derniers vitaux
                    </div>
                    <div style={{ fontWeight: 600 }}>{patient.lastVitals}</div>
                  </div>
                  <div style={{
                    padding: '0.5rem 1rem',
                    background: patient.status === 'Stable' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                    color: patient.status === 'Stable' ? 'var(--success)' : 'var(--warning)',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    fontWeight: 600
                  }}>
                    {patient.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default NurseDashboard;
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
                background: 'rgba(15, 23, 42, 0.6)', 
                border: '1px solid var(--glass-border)',
                borderRadius: '12px',
                color: 'white'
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
                background: 'rgba(15, 23, 42, 0.6)', 
                border: '1px solid var(--glass-border)',
                borderRadius: '12px',
                color: 'white',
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
