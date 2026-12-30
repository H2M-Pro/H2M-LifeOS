
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import DashboardLayout from "./components/layouts/DashboardLayout";

import Dashboard from "./components/pages/Dashboard";
import Goals from "./components/sections/goals/Goals";
import Planning from "./components/sections/planning/Planning";
import Academics from "./components/sections/academics/Academics";
import Skills from "./components/sections/skills/Skills";
import Finance from "./components/sections/finance/Finance";
import Spiritual from "./components/sections/spiritual/Spiritual";
import Health from "./components/sections/health/Health";
import Reports from "./components/sections/reports/Reports";

// Bible feature
import BibleTranslations from "./features/bible/components/BibleTranslations";

import { DialogProvider } from "./context/DialogContext";

import "./App.css";

function App() {
  const [theme, setTheme] = useState(
    localStorage.getItem("lifeos-theme") || "light"
  );

  useEffect(() => {
    localStorage.setItem("lifeos-theme", theme);
  }, [theme]);

  return (
    <BrowserRouter>
      <DialogProvider>
        <DashboardLayout theme={theme} setTheme={setTheme}>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/goals" element={<Goals />} />
            <Route path="/planning" element={<Planning />} />
            <Route path="/academics" element={<Academics />} />
            <Route path="/skills" element={<Skills />} />
            <Route path="/finance" element={<Finance />} />
            <Route path="/spiritual" element={<Spiritual />} />
            <Route path="/health" element={<Health />} />
            <Route path="/reports" element={<Reports />} />

            {/* Bible */}
            <Route path="/bible" element={<BibleTranslations />} />

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </DashboardLayout>
      </DialogProvider>
    </BrowserRouter>
  );
}

export default App;
