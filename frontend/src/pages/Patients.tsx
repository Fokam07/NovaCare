import React, { useState, useEffect } from 'react';
import { Search, UserPlus, FileText, MoreVertical, Loader2, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../api';

interface Patient {
  id: string;
  nom: string;
  prenom: string;
  dateNaissance: string;
  sexe: string;
  telephone?: string;
  currentStatus?: string; // stable, critical, etc.
}

const Patients: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const response = await api.get('/patients');
        setPatients(response.data.patients || []);
      } catch (error) {
        console.error('Failed to fetch patients:', error);
        // Fallback for demo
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

  return (
    <div className="animate-fade">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div style={{ position: 'relative', width: '400px' }}>
          <Search className="input-icon" size={20} />
          <input 
            type="text" 
            placeholder="Rechercher un patient (nom, ID...)" 
            style={{ paddingLeft: '44px' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="btn btn-primary">
          <UserPlus size={18} /> Nouveau Patient
        </button>
      </div>

      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '4rem', textAlign: 'center' }}>
            <Loader2 className="animate-spin" size={40} color="var(--primary)" style={{ margin: '0 auto' }} />
            <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>Chargement des données...</p>
          </div>
        ) : (
          <table className="data-table" style={{ borderSpacing: '0' }}>
            <thead>
              <tr style={{ background: 'rgba(15, 23, 42, 0.4)' }}>
                <th style={{ padding: '1.25rem 1.5rem' }}>Dossier #</th>
                <th>Nom & Prénom</th>
                <th>Âge / Sexe</th>
                <th>Dernière Visite</th>
                <th>État</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPatients.map((p) => (
                <tr key={p.id}>
                  <td style={{ paddingLeft: '1.5rem', fontFamily: 'monospace', color: 'var(--primary)' }}>#PAT-{p.id.slice(0, 4).toUpperCase()}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ 
                        width: '36px', 
                        height: '36px', 
                        borderRadius: '50%', 
                        background: 'var(--glass)', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        border: '1px solid var(--glass-border)',
                        fontWeight: '600'
                      }}>
                        {p.prenom[0]}{p.nom[0]}
                      </div>
                      <span style={{ fontWeight: '500' }}>{p.prenom} {p.nom}</span>
                    </div>
                  </td>
                  <td>
                    {new Date().getFullYear() - new Date(p.dateNaissance).getFullYear()} ans • {p.sexe}
                  </td>
                  <td>{new Date().toLocaleDateString()}</td>
                  <td>
                    <span className={`badge ${p.currentStatus === 'CRITICAL' ? 'badge-danger' : p.currentStatus === 'STABLE' ? 'badge-success' : 'badge-warning'}`}>
                      {p.currentStatus || 'STABLE'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <Link to={`/patients/${p.id}/dossier`} className="btn btn-secondary" style={{ padding: '6px' }} title="Voir dossier">
                        <FileText size={16} />
                      </Link>
                      <button className="btn btn-secondary" style={{ padding: '6px' }}>
                        <MoreVertical size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {!loading && filteredPatients.length === 0 && (
          <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Users size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
            <p>Aucun patient trouvé pour "{searchTerm}"</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Patients;
