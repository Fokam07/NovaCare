import React from 'react';
import { useAuth } from '../context/AuthContext';
import PatientDashboard from './dashboards/PatientDashboard';
import NurseDashboard from './dashboards/NurseDashboard';
import DoctorDashboard from './dashboards/DoctorDashboard';
import AdminDashboard from './dashboards/AdminDashboard';
import SecretaryDashboard from './dashboards/SecretaryDashboard';

const Dashboard: React.FC = () => {
  const { user } = useAuth();

  switch (user?.role) {
    case 'ADMIN':
      return <AdminDashboard />;
    case 'DOCTOR':
      return <DoctorDashboard />;
    case 'NURSE':
      return <NurseDashboard />;
    case 'SECRETARY':
      return <SecretaryDashboard />;
    case 'PATIENT':
      return <PatientDashboard />;
    default:
      return (
        <div style={{ padding: '2rem', textAlign: 'center' }}>
          <h1>Accès Non Autorisé</h1>
          <p>Veuillez contacter l'administrateur si vous pensez qu'il s'agit d'une erreur.</p>
        </div>
      );
  }
};

export default Dashboard;
