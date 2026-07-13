import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import MarketingLayout from "./layouts/MarketingLayout.jsx";
import AppLayout from "./layouts/AppLayout.jsx";
import Landing from "./pages/Landing.jsx";
import Auth from "./pages/Auth.jsx";
import Onboarding from "./pages/Onboarding.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Leads from "./pages/Leads.jsx";
import Conversations from "./pages/Conversations.jsx";
import Conversation from "./pages/Conversation.jsx";
import Settings from "./pages/Settings.jsx";
import { useAuth } from "./context/AuthContext.jsx";

// Gate for everything behind login. Landing + auth stay public.
function RequireAuth() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      {/* Public marketing site */}
      <Route element={<MarketingLayout />}>
        <Route path="/" element={<Landing />} />
      </Route>

      {/* Auth */}
      <Route path="/login" element={<Auth mode="login" />} />
      <Route path="/signup" element={<Auth mode="signup" />} />

      {/* App — JWT required. Onboarding gets its own minimal layout
          (no sidebar — those screens aren't ready until setup is done). */}
      <Route element={<RequireAuth />}>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route element={<AppLayout />}>
          <Route path="/app" element={<Dashboard />} />
          <Route path="/app/leads" element={<Leads />} />
          <Route path="/app/leads/:leadId" element={<Conversation />} />
          <Route path="/app/conversations" element={<Conversations />} />
          <Route path="/app/settings" element={<Settings />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
