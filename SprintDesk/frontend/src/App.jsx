import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import LeadDashboard from './pages/LeadDashboard.jsx';
import EmployeeDashboard from './pages/EmployeeDashboard.jsx';

export default function App() {
  const { user } = useAuth();
  const home = !user ? '/login' : user.role === 'TEAM_LEAD' ? '/lead' : '/employee';

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={home} /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to={home} /> : <Register />} />
      <Route
        path="/lead"
        element={user?.role === 'TEAM_LEAD' ? <LeadDashboard /> : <Navigate to={home} />}
      />
      <Route
        path="/employee"
        element={user?.role === 'EMPLOYEE' ? <EmployeeDashboard /> : <Navigate to={home} />}
      />
      <Route path="*" element={<Navigate to={home} />} />
    </Routes>
  );
}
