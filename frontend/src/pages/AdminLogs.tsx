import React, { useState, useEffect } from 'react';
import { Shield, Clock, User, Globe, Loader2, Search } from 'lucide-react';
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

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await api.get('/admin/access-logs');
        setLogs(response.data || []);
      } catch (error) {
        console.error('Failed to fetch logs:', error);
        // Demo fallback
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

  return (
    <div className="animate-fade">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '2rem' }}>
        <Shield size={32} color="var(--primary)" />
        <h1 style={{ fontSize: '1.8rem' }}>Journaux d'Audit (Logs)</h1>
      </div>

      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search className="input-icon" size={20} />
          <input type="text" placeholder="Filtrer par action, utilisateur ou entité..." style={{ paddingLeft: '44px' }} />
        </div>
      </div>

      <div className="glass-panel">
        {loading ? (
          <div style={{ padding: '4rem', textAlign: 'center' }}>
            <Loader2 className="animate-spin" size={40} color="var(--primary)" style={{ margin: '0 auto' }} />
          </div>
        ) : (
          <table className="data-table" style={{ borderSpacing: 0 }}>
            <thead>
              <tr style={{ background: 'rgba(15, 23, 42, 0.4)' }}>
                <th style={{ padding: '1rem 1.5rem' }}>Horodatage</th>
                <th>Utilisateur</th>
                <th>Action</th>
                <th>Entité</th>
                <th>Adresse IP</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td style={{ paddingLeft: '1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Clock size={14} /> {new Date(log.timestamp).toLocaleString()}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <User size={16} color="var(--primary)" />
                      {log.user ? `${log.user.prenom} ${log.user.nom}` : 'Système'}
                    </div>
                  </td>
                  <td>
                    <span className="badge" style={{ background: 'var(--glass)', border: '1px solid var(--glass-border)', color: 'white' }}>
                      {log.action}
                    </span>
                  </td>
                  <td>{log.entity}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)' }}>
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
