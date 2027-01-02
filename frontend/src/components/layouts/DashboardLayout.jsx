import { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "./DashboardLayout.css";

function DashboardLayout({ children, theme, setTheme, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const navigate = useNavigate();

  const navigationItems = [
    { label: "Dashboard", icon: "⌂", path: "/dashboard" },
    { label: "Goals & Objectives", icon: "◎", path: "/goals" },
    { label: "Planning", icon: "▦", path: "/planning" },
    { label: "Academics", icon: "▤", path: "/academics" },
    { label: "Skills & Projects", icon: "⌘", path: "/skills" },
    { label: "Finance", icon: "◈", path: "/finance" },
    { label: "Spiritual Life", icon: "✧", path: "/spiritual" },
    { label: "Bible Tracker", icon: "♧", path: "/bible-tracker" },
    { label: "Health", icon: "♡", path: "/health" },
    { label: "Reports", icon: "▥", path: "/reports" },
  ];

  const closeMenu = () => setMenuOpen(false);

  const toggleMenu = () => {
    setMenuOpen((previous) => !previous);
  };

  const openLogoutModal = () => {
    closeMenu();
    setShowLogoutModal(true);
  };

  const closeLogoutModal = () => {
    if (!isLoggingOut) {
      setShowLogoutModal(false);
    }
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      if (onLogout) {
        await onLogout();
      } else {
        navigate("/login", { replace: true });
      }
    } catch (error) {
      console.error("Logout failed:", error);
      setIsLoggingOut(false);
    }
  };

  // Close mobile menu and logout dialog with Escape.
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key !== "Escape") return;

      if (showLogoutModal && !isLoggingOut) {
        setShowLogoutModal(false);
        return;
      }

      if (menuOpen) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen, showLogoutModal, isLoggingOut]);

  // Prevent background scrolling when mobile navigation is open.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <div className={`app-layout ${theme || "light"}`}>
      {/* MOBILE OVERLAY */}
      {menuOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeMenu}
          aria-hidden="true"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}
        aria-label="Main navigation"
      >
        {/* BRAND */}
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

          <div className="sidebar-brand-text">
            <h2>LifeOS</h2>
            <span>PERSONAL LIFE MANAGEMENT</span>
          </div>

          <button
            type="button"
            className="sidebar-close-button"
            onClick={closeMenu}
            aria-label="Close navigation"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        {/* NAVIGATION */}
        <nav className="sidebar-navigation">
          <span className="sidebar-section-label">WORKSPACE</span>

          <div className="sidebar-navigation-list">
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
                <span className="sidebar-icon" aria-hidden="true">
                  {item.icon}
                </span>

                <span className="sidebar-link-label">{item.label}</span>

                <span className="sidebar-active-indicator" />
              </NavLink>
            ))}
          </div>
        </nav>

        {/* SIDEBAR BOTTOM */}
        {/* <div className="sidebar-bottom"> */}
          {/* 2027 VISION */}
          <div className="sidebar-motto">
            <div className="sidebar-motto-heading">
              <span className="sidebar-motto-dot" />
              <span className="sidebar-motto-label">2027 VISION</span>
            </div>

            <p>Rooted in God.</p>
            <p>Disciplined in Growth.</p>
            <p>Established for Impact.</p>
          </div>

          {/* LOGOUT */}
          {/* <div className="sidebar-logout"> */}
            <button
              type="button"
              className="sidebar-logout-button"
              onClick={openLogoutModal}
              disabled={isLoggingOut}
            >
              <span className="sidebar-logout-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M10 17l5-5-5-5" />
                  <path d="M15 12H3" />
                  <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
                </svg>
              </span>

              <span className="sidebar-logout-text">
                <strong>Sign out</strong>
                {/* <small>End your current session</small> */}
              </span>

              <span className="sidebar-logout-arrow">→</span>
            </button>
          {/* </div> */}
        {/* </div> */}
      </aside>

      {/* MAIN CONTENT */}
      <div className="main-wrapper">
        {/* TOPBAR */}
        <header className="topbar">
          <button
            type="button"
            className={`mobile-menu-button ${
              menuOpen ? "menu-button-open" : ""
            }`}
            onClick={toggleMenu}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M4 6h16" />
                <path d="M4 12h16" />
                <path d="M4 18h16" />
              </svg>
            )}
          </button>

          <div className="topbar-title">
            <h1>My Workspace</h1>
            <p>Manage my life with intention.</p>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="theme-toggle"
              onClick={() =>
                setTheme(theme === "dark" ? "light" : "dark")
              }
              aria-label={`Switch to ${
                theme === "dark" ? "light" : "dark"
              } mode`}
              title={`Switch to ${
                theme === "dark" ? "light" : "dark"
              } mode`}
            >
              {theme === "dark" ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2" />
                  <path d="M12 20v2" />
                  <path d="m4.93 4.93 1.42 1.42" />
                  <path d="m17.65 17.65 1.42 1.42" />
                  <path d="M2 12h2" />
                  <path d="M20 12h2" />
                  <path d="m4.93 19.07 1.42-1.42" />
                  <path d="m17.65 6.35 1.42-1.42" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />
                </svg>
              )}
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="page-content">{children}</main>
      </div>

      {/* LOGOUT CONFIRMATION MODAL */}
      {showLogoutModal && (
        <div
          className="logout-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeLogoutModal();
            }
          }}
        >
          <section
            className="logout-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            aria-describedby="logout-description"
          >
            <button
              type="button"
              className="logout-close"
              onClick={closeLogoutModal}
              disabled={isLoggingOut}
              aria-label="Close logout dialog"
            >
              ×
            </button>

            <div className="logout-dialog-icon">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M10 17l5-5-5-5" />
                <path d="M15 12H3" />
                <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
              </svg>
            </div>

            <div className="logout-dialog-content">
              <span className="logout-eyebrow">SESSION MANAGEMENT</span>

              <h2 id="logout-title">Leaving your workspace?</h2>

              <p id="logout-description">
                Are you sure you want to sign out of H2M LifeOS?
              </p>
            </div>

            <div className="logout-session-info">
              <span className="logout-session-indicator" />

              <div>
                <strong>Current session</strong>
                <small>Active · H2M LifeOS</small>
              </div>
            </div>

            <div className="logout-dialog-actions">
              <button
                type="button"
                className="logout-stay-button"
                onClick={closeLogoutModal}
                disabled={isLoggingOut}
              >
                Stay signed in
              </button>

              <button
                type="button"
                className="logout-confirm-button"
                onClick={handleLogout}
                disabled={isLoggingOut}
              >
                {isLoggingOut ? (
                  <>
                    <span className="logout-spinner" />
                    Signing out...
                  </>
                ) : (
                  <>
                    Sign out
                    <span>→</span>
                  </>
                )}
              </button>
            </div>

            <div className="logout-dialog-footer">
              <span>H2M</span>
              <p>Hope to Millions · Personal Workspace</p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default DashboardLayout;