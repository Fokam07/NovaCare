import React from 'react';
import { 
  Users, 
  Activity, 
  Clock, 
  TrendingUp,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';

const Dashboard: React.FC = () => {
  return (
    <div className="animate-fade">
      <div className="stat-grid">
        <div className="glass-panel stat-card">
          <div className="stat-icon" style={{ background: 'rgba(42, 168, 224, 0.1)', color: 'var(--sky-blue)' }}>
            <Users size={28} />
          </div>
          <div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Patients Actifs</p>
            <h3 style={{ fontSize: '1.5rem' }}>1,284</h3>
          </div>
          <div style={{ marginLeft: 'auto', color: 'var(--success)', display: 'flex', alignItems: 'center', fontSize: '0.8rem' }}>
            <TrendingUp size={14} style={{ marginRight: '4px' }} /> +12%
          </div>
        </div>

        <div className="glass-panel stat-card">
          <div className="stat-icon" style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' }}>
            <AlertTriangle size={28} />
          </div>
          <div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Urgences (Triage)</p>
            <h3 style={{ fontSize: '1.5rem' }}>14</h3>
          </div>
          <span className="badge badge-danger">Critique</span>
        </div>

        <div className="glass-panel stat-card">
          <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
            <CheckCircle2 size={28} />
          </div>
          <div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Consultations Jour</p>
            <h3 style={{ fontSize: '1.5rem' }}>42</h3>
          </div>
        </div>

        <div className="glass-panel stat-card">
          <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)' }}>
            <Clock size={28} />
          </div>
          <div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Temps d'attente moy.</p>
            <h3 style={{ fontSize: '1.5rem' }}>18 min</h3>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.2rem' }}>Dernières Activités</h3>
            <button className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '6px 12px' }}>Voir Tout</button>
          </div>
          
          <table className="data-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Type</th>
                <th>Status</th>
                <th>Heure</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--glass)', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center', color: 'var(--sky-blue)' }}>JD</div>
                  Jean Dupont
                </td>
                <td>Consultation</td>
                <td><span className="badge badge-success">Terminé</span></td>
                <td>14:30</td>
              </tr>
              <tr>
                <td style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--glass)', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center' }}>ML</div>
                  Marie Lambert
                </td>
                <td>Triage / Signes Vitaux</td>
                <td><span className="badge badge-danger">Urgent</span></td>
                <td>14:45</td>
              </tr>
              <tr>
                <td style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--glass)', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center' }}>PR</div>
                  Pierre Richard
                </td>
                <td>Mise à jour Dossier</td>
                <td><span className="badge badge-warning">En cours</span></td>
                <td>15:00</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem' }}>Signes Vitaux (Temps Réel)</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ borderLeft: '4px solid var(--sky-blue)', padding: '0 1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>Rythme Cardiaque</span>
                <span style={{ color: 'var(--sky-blue)', fontWeight: '600' }}>72 bpm</span>
              </div>
              <div style={{ width: '100%', height: '6px', background: 'var(--glass)', borderRadius: '3px' }}>
                <div style={{ width: '70%', height: '100%', background: 'var(--sky-blue)', borderRadius: '3px' }}></div>
              </div>
            </div>

            <div style={{ borderLeft: '4px solid var(--danger)', padding: '0 1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>Pression Artérielle</span>
                <span style={{ color: 'var(--danger)', fontWeight: '600' }}>140/90</span>
              </div>
              <div style={{ width: '100%', height: '6px', background: 'var(--glass)', borderRadius: '3px' }}>
                <div style={{ width: '85%', height: '100%', background: 'var(--danger)', borderRadius: '3px' }}></div>
              </div>
            </div>

            <div style={{ borderLeft: '4px solid var(--success)', padding: '0 1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>Oxygène (SpO2)</span>
                <span style={{ color: 'var(--success)', fontWeight: '600' }}>98%</span>
              </div>
              <div style={{ width: '100%', height: '6px', background: 'var(--glass)', borderRadius: '3px' }}>
                <div style={{ width: '98%', height: '100%', background: 'var(--success)', borderRadius: '3px' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
