import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CivicSessionProvider } from './hooks/useCivicSession';
import DashboardPage from './pages/DashboardPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import HelpSupportPage from './pages/HelpSupportPage';
import LandingPage from './pages/LandingPage';
import MyReportsPage from './pages/MyReportsPage';
import NotificationsPage from './pages/NotificationsPage';
import ReportedIssuesPage from './pages/ReportedIssuesPage';
import ReportIssuePage from './pages/ReportIssuePage';
import SettingsPage from './pages/SettingsPage';
import SignInPage from './pages/SignInPage';
import SignUpPage from './pages/SignUpPage';
import IssueMapPage from './pages/IssueMapPage';

export default function App() {
  return (
    <CivicSessionProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/report-issue" element={<ReportIssuePage />} />
<Route path="/issue-map" element={<IssueMapPage />} />
          <Route path="/issues" element={<ReportedIssuesPage />} />
          <Route path="/my-reports" element={<MyReportsPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/help" element={<HelpSupportPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </CivicSessionProvider>
  );
}
