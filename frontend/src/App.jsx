
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";

// Layout
import DashboardLayout from "./components/layouts/DashboardLayout";

// Authentication
import Login from "./components/auth/Login";

// Dashboard pages
import Dashboard from "./components/pages/Dashboard";

// Application sections
import Goals from "./components/sections/goals/Goals";
import Planning from "./components/sections/planning/Planning";
import Academics from "./components/sections/academics/Academics";
import Skills from "./components/sections/skills/Skills";
import Finance from "./components/sections/finance/Finance";
import Spiritual from "./components/sections/spiritual/Spiritual";
import Health from "./components/sections/health/Health";
import Reports from "./components/sections/reports/Reports";

// Financial feature
import FinancialTransactionForm from "./features/financial/FinancialTransactionForm";

// Bible features
import BibleTranslations from "./features/bible/components/BibleTranslations";
import BibleTracker from "./features/bible-tracker/BibleTracker";

// Context
import { DialogProvider } from "./context/DialogContext";

// Global styles
import "./App.css";

// ==========================================
// 1. PROTECTED APPLICATION ROUTES
// ==========================================

function ProtectedApp({ theme, setTheme, onLogout }) {
  return (
    <DashboardLayout
      theme={theme}
      setTheme={setTheme}
      onLogout={onLogout}
    >
      <Routes>
        {/* Default route */}
        <Route
          path="/"
          element={<Navigate to="/dashboard" replace />}
        />

        {/* Dashboard */}
        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        {/* Application sections */}
        <Route path="/goals" element={<Goals />} />
        <Route path="/planning" element={<Planning />} />
        <Route path="/academics" element={<Academics />} />
        <Route path="/skills" element={<Skills />} />

        {/* Finance */}
        <Route
          path="/finance"
          element={
            <>
              <Finance />
              <FinancialTransactionForm />
            </>
          }
        />

        {/* Spiritual and personal development */}
        <Route path="/spiritual" element={<Spiritual />} />
        <Route path="/health" element={<Health />} />
        <Route path="/reports" element={<Reports />} />

        {/* Bible translations */}
        <Route
          path="/bible"
          element={<BibleTranslations />}
        />

        {/* Bible Tracker */}
        <Route
          path="/bible-tracker"
          element={<BibleTracker />}
        />

        {/* Unknown routes */}
        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />
      </Routes>
    </DashboardLayout>
  );
}

// ==========================================
// 2. LOGIN ROUTE
// ==========================================

function LoginRoute({ onLogin }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = () => {
    onLogin();

    const from = location.state?.from;

    const destination = from
      ? `${from.pathname || "/dashboard"}${from.search || ""}${from.hash || ""}`
      : "/dashboard";

    navigate(destination, { replace: true });
  };

  return <Login onLogin={handleLogin} />;
}

// ==========================================
// 3. MAIN APPLICATION CONTENT
// ==========================================

function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();

  // Theme management
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("lifeos-theme") || "light";
  });

  useEffect(() => {
    localStorage.setItem("lifeos-theme", theme);
  }, [theme]);

  // Authentication management
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem("h2m_authenticated") === "true";
  });

  // Successful login
  const handleLogin = () => {
    sessionStorage.setItem("h2m_authenticated", "true");
    setIsAuthenticated(true);
  };

  // Logout
  const handleLogout = () => {
    sessionStorage.removeItem("h2m_authenticated");
    setIsAuthenticated(false);
    navigate("/login", { replace: true });
  };

  // Application routing
  return (
    <Routes>
      {/* Public login route */}
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <LoginRoute onLogin={handleLogin} />
          )
        }
      />

      {/* Protected application routes */}
      <Route
        path="/*"
        element={
          isAuthenticated ? (
            <ProtectedApp
              theme={theme}
              setTheme={setTheme}
              onLogout={handleLogout}
            />
          ) : (
            <Navigate
              to="/login"
              replace
              state={{
                from: {
                  pathname: location.pathname,
                  search: location.search,
                  hash: location.hash,
                },
              }}
            />
          )
        }
      />
    </Routes>
  );
}

// ==========================================
// 4. ROOT APPLICATION COMPONENT
// ==========================================

function App() {
  return (
    <BrowserRouter>
      <DialogProvider>
        <AppContent />
      </DialogProvider>
    </BrowserRouter>
  );
}

export default App;
