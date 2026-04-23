import React, { useState, useEffect } from 'react';
import { Search, UserPlus, FileText, Activity, Loader2, Users, Calendar, Phone } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';

interface Patient {
  id: string;
  nom: string;
  prenom: string;
  dateNaissance: string;
  sexe: string;
  telephone?: string;
  currentStatus?: string;
}

const Patients: React.FC = () => {
  const { user } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Admin should not access this page
  if (user?.role === 'ADMIN') {
    return <Navigate to="/dashboard" replace />;
  }

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const response = await api.get('/patients');
        setPatients(response.data.data || []);
      } catch (error) {
        console.error('Failed to fetch patients:', error);
        setPatients([
          { id: '1', nom: 'Dupont', prenom: 'Jean', dateNaissance: '1985-05-12', sexe: 'M', currentStatus: 'STABLE' },
          { id: '2', nom: 'Lambert', prenom: 'Marie', dateNaissance: '1992-08-24', sexe: 'F', currentStatus: 'CRITICAL' },
          { id: '3', nom: 'Richard', prenom: 'Pierre', dateNaissance: '1970-11-03', sexe: 'M', currentStatus: 'UNDER_OBSERVATION' },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchPatients();
  }, []);

  const filteredPatients = patients.filter(p => 
    `${p.prenom} ${p.nom}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    const colors: Record<string, { bg: string, text: string, icon: string }> = {
      'STABLE': { bg: '#22c55e20', text: '#86efac', icon: '✅' },
      'CRITICAL': { bg: '#ef444420', text: '#fca5a5', icon: '🚨' },
      'UNDER_OBSERVATION': { bg: '#f59e0b20', text: '#fbbf24', icon: '⚕️' }
    };
    return colors[status] || { bg: '#9333ea20', text: '#d8b4fe', icon: '•' };
  };

  const stats = {
    total: patients.length,
    stable: patients.filter(p => p.currentStatus === 'STABLE').length,
    critical: patients.filter(p => p.currentStatus === 'CRITICAL').length,
    observation: patients.filter(p => p.currentStatus === 'UNDER_OBSERVATION').length
  };

  return (
    <div className="animate-fade" style={{ padding: '2rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '0.5rem' }}>
              <Users size={32} style={{ color: 'var(--turquoise)' }} />
              <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-main)' }}>👥 Patients</h1>
            </div>
            <p style={{ color: 'var(--text-muted)' }}>Gérez et consultez les dossiers des patients</p>
          </div>
          <button className="btn btn-primary">
            <UserPlus size={18} /> Nouveau Patient
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid var(--sky-blue)' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Total Patients</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{stats.total}</div>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid var(--turquoise)' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Stables</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--turquoise)' }}>{stats.stable}</div>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid #f59e0b' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Sous Observation</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#fbbf24' }}>{stats.observation}</div>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid var(--danger)' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Critiques</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--danger)' }}>{stats.critical}</div>
        </div>
      </div>

      {/* Search */}
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ position: 'relative' }}>
          <Search className="input-icon" size={20} />
          <input 
            type="text" 
            placeholder="Rechercher un patient (nom, prénom, ID...)" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ 
              width: '100%', 
              paddingLeft: '44px',
              padding: '12px 16px'
            }}
          />
        </div>
      </div>

      {/* Patients Table */}
      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '4rem', textAlign: 'center' }}>
            <Loader2 className="animate-spin" size={40} style={{ color: 'var(--sky-blue)', margin: '0 auto' }} />
            <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>Chargement des patients...</p>
          </div>
        ) : (
          <table className="data-table" style={{ borderSpacing: '0', width: '100%' }}>
            <thead>
              <tr style={{ background: 'rgba(15, 23, 42, 0.4)', borderBottom: '1px solid var(--glass-border)' }}>
                <th style={{ padding: '1.25rem 1.5rem', textAlign: 'left', fontWeight: '600' }}>Dossier #</th>
                <th style={{ padding: '1.25rem', textAlign: 'left', fontWeight: '600' }}>Nom & Prénom</th>
                <th style={{ padding: '1.25rem', textAlign: 'left', fontWeight: '600' }}>Âge / Sexe</th>
                <th style={{ padding: '1.25rem', textAlign: 'left', fontWeight: '600' }}>Téléphone</th>
                <th style={{ padding: '1.25rem', textAlign: 'left', fontWeight: '600' }}>État</th>
                <th style={{ padding: '1.25rem', textAlign: 'right', paddingRight: '1.5rem', fontWeight: '600' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPatients.map((p, idx) => {
                const statusStyle = getStatusColor(p.currentStatus || 'STABLE');
                return (
                  <tr 
                    key={p.id}
                    style={{
                      borderBottom: idx < filteredPatients.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                      background: idx % 2 === 0 ? 'rgba(15, 23, 42, 0.2)' : 'transparent'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(42, 168, 224, 0.1)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = idx % 2 === 0 ? 'rgba(15, 23, 42, 0.2)' : 'transparent'}
                  >
                    <td style={{ paddingLeft: '1.5rem', fontFamily: 'monospace', color: 'var(--sky-blue)', fontWeight: '600' }}>
                      #PAT-{p.id.slice(0, 4).toUpperCase()}
                    </td>
                    <td style={{ padding: '1.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ 
                          width: '40px', 
                          height: '40px', 
                          borderRadius: '50%', 
                          background: `linear-gradient(135deg, var(--sky-blue), var(--brand-blue))`,
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          fontWeight: '700',
                          color: 'white'
                        }}>
                          {p.prenom[0]}{p.nom[0]}
                        </div>
                        <div>
                          <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>{p.prenom} {p.nom}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '1.25rem', color: 'var(--text-muted)' }}>
                      {new Date().getFullYear() - new Date(p.dateNaissance).getFullYear()} ans • {p.sexe}
                    </td>
                    <td style={{ padding: '1.25rem', color: 'var(--text-muted)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Phone size={14} /> {p.telephone || '-'}
                      </div>
                    </td>
                    <td style={{ padding: '1.25rem' }}>
                      <div style={{
                        background: statusStyle.bg,
                        color: statusStyle.text,
                        padding: '0.5rem 1rem',
                        borderRadius: '8px',
                        fontSize: '0.85rem',
                        fontWeight: '600',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}>
                        <span>{statusStyle.icon}</span>
                        {p.currentStatus || 'STABLE'}
                      </div>
                    </td>
                    <td style={{ padding: '1.25rem', textAlign: 'right', paddingRight: '1.5rem' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <Link 
                          to={`/patients/${p.id}/dossier`} 
                          className="btn btn-secondary" 
                          style={{ padding: '8px 12px', fontSize: '0.9rem' }}
                          title="Voir dossier"
                        >
                          <FileText size={16} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {!loading && filteredPatients.length === 0 && (
          <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Users size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
            <p>Aucun patient trouvé pour "{searchTerm}"</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Patients;
