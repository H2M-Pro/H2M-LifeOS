
import { useState } from "react";
import { NavLink } from "react-router-dom";
function DashboardLayout({ children, theme, setTheme }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navigationItems = [
  { label: "Dashboard", icon: "⌂", path: "/dashboard" },
  { label: "Goals & Objectives", icon: "◎", path: "/goals" },
  { label: "Planning", icon: "▦", path: "/planning" },
  { label: "Academics", icon: "▤", path: "/academics" },
  { label: "Skills & Projects", icon: "⌘", path: "/skills" },
  { label: "Finance", icon: "◈", path: "/finance" },
  { label: "Spiritual Life", icon: "✧", path: "/spiritual" },
  { label: "Health", icon: "♡", path: "/health" },
  { label: "Reports", icon: "▥", path: "/reports" },
];

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <div className={`app-layout ${theme}`}>
      {menuOpen && (
        <div className="sidebar-overlay" onClick={closeMenu}></div>
      )}

      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <img
            src={
              theme === "dark"
                ? "/logos/h2mlogo_b.jpeg"
                : "/logos/h2mlogo_w.jpg"
            }
            alt="H2M Logo"
            className="sidebar-logo"
          />
          <div>
            <h2>H2M LifeOS</h2>
            <span>PERSONAL LIFE MANAGEMENT</span>
          </div>
        </div>

        {navigationItems.map((item) => (
  <NavLink
    key={item.path}
    to={item.path}
    end={item.path === "/dashboard"}
    className={({ isActive }) =>
      `sidebar-link ${isActive ? "active" : ""}`
    }
    onClick={closeMenu}
  >
    <span className="sidebar-icon">{item.icon}</span>
    <span>{item.label}</span>
  </NavLink>
))}
        <div className="sidebar-footer">
          <p>Rooted in God.</p>
          <p>Disciplined in Growth.</p>
          <p>Established for Impact.</p>
        </div>
      </aside>

      <div className="main-wrapper">
        <header className="topbar">
          <button
            className="mobile-menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            ☰
          </button>

          <div className="topbar-title">
            <h1>My Workspace</h1>
            <p>Manage my life with intention.</p>
          </div>

          <button
            className="theme-toggle"
            onClick={() =>
              setTheme(theme === "dark" ? "light" : "dark")
            }
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? "☀" : "☾"}
          </button>
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}

export default DashboardLayout;
