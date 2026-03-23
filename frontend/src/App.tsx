import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ExceptionsProvider } from './context/ExceptionsContext'
import RequireAuth from './components/RequireAuth'
import RequireAdmin from './components/RequireAdmin'
import ProtectedLayout from './components/ProtectedLayout'
import Login from './pages/Login'
import ControlTower from './pages/ControlTower'
import CFODashboard from './pages/CFODashboard'
import Ingestion from './pages/Ingestion'
import Profile from './pages/Profile'
import ReconCycles from './pages/ReconCycles'
import ReconCycleDetail from './pages/ReconCycleDetail'
import Exceptions from './pages/Exceptions'
import ExceptionDetail from './pages/ExceptionDetail'
import Transactions from './pages/Transactions'
import Settlement from './pages/Settlement'
import Reports from './pages/Reports'
import Approvals from './pages/Approvals'
import SettingsLayout from './pages/settings/SettingsLayout'
import Users from './pages/settings/Users'
import UserForm from './pages/settings/UserForm'
import LinesOfBusiness from './pages/settings/LinesOfBusiness'
import LOBForm from './pages/settings/LOBForm'
import Placeholder from './pages/settings/Placeholder'
import Partners from './pages/settings/Partners'
import PartnerForm from './pages/settings/PartnerForm'
import RoleConfiguration from './pages/settings/RoleConfiguration'
import MatchingRules from './pages/settings/MatchingRules'
import Tolerance from './pages/settings/Tolerance'

function ProtectedRoutes() {
  return (
    <RequireAuth>
      <ProtectedLayout />
    </RequireAuth>
  )
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<ProtectedRoutes />}>
        <Route index element={<ControlTower />} />
        <Route path="cfo-dashboard" element={<CFODashboard />} />
        <Route path="recon-jobs" element={<ReconCycles />} />
        <Route path="recon-jobs/cycle/:cycleId" element={<ReconCycleDetail />} />
        <Route path="recon-jobs/:batchId" element={<Navigate to="/recon-jobs" replace />} />
        <Route path="recon-jobs/:batchId/exceptions" element={<Navigate to="/exceptions" replace />} />
        <Route path="recon-jobs/:batchId/exceptions/:exceptionId" element={<ExceptionDetail />} />
        <Route path="ingestion" element={<Ingestion />} />
        <Route path="batches" element={<Navigate to="/recon-jobs" replace />} />
        <Route path="batches/:batchId" element={<Navigate to="/recon-jobs" replace />} />
        <Route path="batches/:batchId/exceptions" element={<Navigate to="/exceptions" replace />} />
        <Route path="batches/:batchId/exceptions/:exceptionId" element={<ExceptionDetail />} />
        <Route path="exceptions" element={<Exceptions />} />
        <Route path="exceptions/:exceptionId" element={<ExceptionDetail />} />
        <Route path="transactions" element={<Transactions />} />
        <Route path="settlement" element={<Settlement />} />
        <Route path="revenue" element={<Navigate to="/cfo-dashboard" replace />} />
        <Route path="reports" element={<Reports />} />
        <Route path="approvals" element={<Approvals />} />
        <Route path="bulk-resolution" element={<Navigate to="/exceptions" replace />} />
        <Route path="admin" element={<Navigate to="/settings" replace />} />
        <Route path="profile" element={<Profile />} />
        <Route path="settings" element={<RequireAdmin><SettingsLayout /></RequireAdmin>}>
          <Route index element={<Navigate to="users" replace />} />
          <Route path="users" element={<Users />} />
          <Route path="users/new" element={<UserForm />} />
          <Route path="users/:id" element={<UserForm />} />
          <Route path="lobs" element={<LinesOfBusiness />} />
          <Route path="lobs/new" element={<LOBForm />} />
          <Route path="lobs/:id" element={<LOBForm />} />
          <Route path="recon-types" element={<Navigate to="/settings/lobs" replace />} />
          <Route path="partners" element={<Partners />} />
          <Route path="partners/new" element={<PartnerForm />} />
          <Route path="partners/:id" element={<PartnerForm />} />
          <Route path="role-config" element={<RoleConfiguration />} />
          <Route path="rules" element={<MatchingRules />} />
          <Route path="tolerance" element={<Tolerance />} />
          <Route path="audit" element={<Placeholder />} />
        </Route>
      </Route>
    </Routes>
  )
}

function App() {
  return (
    <AuthProvider>
      <ExceptionsProvider>
        <AppRoutes />
      </ExceptionsProvider>
    </AuthProvider>
  )
}

export default App
