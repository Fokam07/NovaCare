import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import SecretaryPatients from './pages/SecretaryPatients';
import Triage from './pages/Triage';
import DossierMedical from './pages/DossierMedical';
import AdminLogs from './pages/AdminLogs';
import AdminUsers from './pages/AdminUsers';
import Consultations from './pages/Consultations';
import ConsultationDetails from './pages/ConsultationDetails';
import ChangePasswordPage from './pages/ChangePasswordPage';
import PrescriptionView from './pages/PrescriptionView';
import VitalSignsHistory from './pages/VitalSignsHistory';
import './styles/global.css';
import './styles/login.css';
import './styles/dashboard.css';
import './styles/sidebar.css';
import './styles/secretary.css';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
             <Route path="/dashboard" element={<Dashboard />} />
             <Route path="/patients" element={<Patients />} />
             <Route path="/secretary/patients" element={<SecretaryPatients />} />
             <Route path="/patients/:id/dossier" element={<DossierMedical />} />
             <Route path="/triage" element={<Triage />} />
             <Route path="/consultations" element={<Consultations />} />
             <Route path="/consultations/:patientId/details" element={<ConsultationDetails />} />
             <Route path="/admin-logs" element={<AdminLogs />} />
             <Route path="/admin-users" element={<AdminUsers />} />
             <Route path="/profile" element={<DossierMedical />} />
             <Route path="/prescriptions" element={<PrescriptionView />} />
             <Route path="/dossier-medical" element={<DossierMedical />} />
             <Route path="/vital-signs-history" element={<VitalSignsHistory />} />
             <Route path="/change-password" element={<ChangePasswordPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthProvider>
  );
};

export default App;
