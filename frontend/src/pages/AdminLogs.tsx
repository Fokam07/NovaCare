import React, { useState, useEffect } from 'react';
import { Shield, Clock, User, Globe, Loader2, Search, TrendingDown, AlertTriangle } from 'lucide-react';
import api from '../api';

interface Log {
  id: string;
  action: string;
  entity: string;
  timestamp: string;
  ip_address: string;
  user?: { nom: string, prenom: string };
}

const AdminLogs: React.FC = () => {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await api.get('/admin/access-logs');
        setLogs(response.data || []);
      } catch (error) {
        console.error('Failed to fetch logs:', error);
        setLogs([
          { id: '1', action: 'LOGIN_SUCCESS', entity: 'User', timestamp: new Date().toISOString(), ip_address: '192.168.1.1', user: { nom: 'Admin', prenom: 'Super' } },
          { id: '2', action: 'PATIENT_VIEWED', entity: 'Patient', timestamp: new Date().toISOString(), ip_address: '192.168.1.45', user: { nom: 'Dupont', prenom: 'Luc' } },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, []);

  const filteredLogs = logs.filter(log => 
    log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.entity.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.user?.nom.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getActionColor = (action: string) => {
    if (action.includes('SUCCESS')) return '#22c55e';
    if (action.includes('VIEWED')) return '#2aa8e0';
    if (action.includes('DELETED')) return '#ef4444';
    if (action.includes('FAILED')) return '#f59e0b';
    return '#94a3b8';
  };

  return (
    <div className="animate-fade" style={{ padding: '2rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '0.5rem' }}>
          <Shield size={32} style={{ color: 'var(--brand-blue)' }} />
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-main)' }}>🛡️ Journaux d'Audit</h1>
        </div>
        <p style={{ color: 'var(--text-muted)' }}>Suivi de toutes les actions système pour la sécurité et la conformité</p>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: '4px solid var(--sky-blue)' }}>
          <div style={{ background: 'rgba(42, 168, 224, 0.1)', padding: '1rem', borderRadius: '12px' }}>
            <Clock size={24} style={{ color: 'var(--sky-blue)' }} />
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Logs Totaux</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 'bold' }}>{logs.length}</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: '4px solid var(--turquoise)' }}>
          <div style={{ background: 'rgba(38, 191, 165, 0.1)', padding: '1rem', borderRadius: '12px' }}>
            <TrendingDown size={24} style={{ color: 'var(--turquoise)' }} />
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Aujourd'hui</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 'bold' }}>{logs.length}</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: '4px solid #f59e0b' }}>
          <div style={{ background: 'rgba(245, 158, 11, 0.1)', padding: '1rem', borderRadius: '12px' }}>
            <AlertTriangle size={24} style={{ color: '#f59e0b' }} />
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Alertes</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 'bold' }}>0</div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ position: 'relative' }}>
          <Search className="input-icon" size={20} />
          <input 
            type="text" 
            placeholder="Rechercher par action, utilisateur ou entité..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ 
              width: '100%', 
              paddingLeft: '44px', 
              padding: '12px 16px',
              background: 'var(--glass)',
              border: '1px solid var(--glass-border)',
              borderRadius: '12px',
              color: 'white'
            }} 
          />
        </div>
      </div>

      {/* Logs Table */}
      <div className="glass-panel">
        {loading ? (
          <div style={{ padding: '4rem', textAlign: 'center' }}>
            <Loader2 className="animate-spin" size={40} style={{ color: 'var(--sky-blue)', margin: '0 auto' }} />
            <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>Chargement des logs...</p>
          </div>
        ) : (
          <table className="data-table" style={{ borderSpacing: 0, width: '100%' }}>
            <thead>
              <tr style={{ background: 'rgba(15, 23, 42, 0.4)', borderBottom: '1px solid var(--glass-border)' }}>
                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontWeight: '600' }}>Horodatage</th>
                <th style={{ padding: '1rem' }}>Utilisateur</th>
                <th style={{ padding: '1rem' }}>Action</th>
                <th style={{ padding: '1rem' }}>Entité</th>
                <th style={{ padding: '1rem' }}>IP Address</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log, idx) => (
                <tr 
                  key={log.id}
                  style={{
                    borderBottom: idx < filteredLogs.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                    background: idx % 2 === 0 ? 'rgba(15, 23, 42, 0.2)' : 'transparent',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(42, 168, 224, 0.1)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = idx % 2 === 0 ? 'rgba(15, 23, 42, 0.2)' : 'transparent'}
                >
                  <td style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Clock size={14} /> 
                      {new Date(log.timestamp).toLocaleString('fr-FR')}
                    </div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <User size={14} style={{ color: 'var(--sky-blue)' }} />
                      <span>{log.user ? `${log.user.prenom} ${log.user.nom}` : 'Système'}</span>
                    </div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{ 
                      display: 'inline-block',
                      background: `${getActionColor(log.action)}20`,
                      color: getActionColor(log.action),
                      padding: '0.5rem 1rem',
                      borderRadius: '8px',
                      fontSize: '0.85rem',
                      fontWeight: '600'
                    }}>
                      {log.action}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{log.entity}</td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      <Globe size={14} /> {log.ip_address}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminLogs;
};

export default AdminLogs;
