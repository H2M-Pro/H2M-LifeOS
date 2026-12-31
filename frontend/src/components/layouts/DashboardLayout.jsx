
import { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";

function DashboardLayout({
  children,
  theme,
  setTheme,
  onLogout,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const navigate = useNavigate();

  // ==========================================
  // NAVIGATION ITEMS
  // ==========================================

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

  // ==========================================
  // CLOSE MOBILE MENU
  // ==========================================

  const closeMenu = () => {
    setMenuOpen(false);
  };

  // ==========================================
  // OPEN LOGOUT MODAL
  // ==========================================

  const openLogoutModal = () => {
    closeMenu();
    setShowLogoutModal(true);
  };

  // ==========================================
  // HANDLE LOGOUT
  // ==========================================

  const handleLogout = () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    // Clear the authentication session and redirect.
    if (onLogout) {
      onLogout();
    } else {
      navigate("/login", { replace: true });
    }
  };

  // ==========================================
  // CLOSE MODAL WITH ESCAPE KEY
  // ==========================================

  useEffect(() => {
    if (!showLogoutModal) return;

    const handleEscape = (event) => {
      if (event.key === "Escape" && !isLoggingOut) {
        setShowLogoutModal(false);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [showLogoutModal, isLoggingOut]);

  // ==========================================
  // COMPONENT UI
  // ==========================================

  return (
    <div className={`app-layout ${theme}`}>

      {/* ======================================
          MOBILE SIDEBAR OVERLAY
      ======================================= */}

      {menuOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeMenu}
        />
      )}


      {/* ======================================
          SIDEBAR
      ======================================= */}

      <aside
        className={`sidebar ${
          menuOpen ? "sidebar-open" : ""
        }`}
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

          <div>
            <h2>H2M LifeOS</h2>
            <span>PERSONAL LIFE MANAGEMENT</span>
          </div>

        </div>


        {/* NAVIGATION */}
        <nav className="sidebar-navigation">

          {navigationItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/dashboard"}
              className={({ isActive }) =>
                `sidebar-link ${
                  isActive ? "active" : ""
                }`
              }
              onClick={closeMenu}
            >
              <span className="sidebar-icon">
                {item.icon}
              </span>

              <span>{item.label}</span>
            </NavLink>
          ))}

        </nav>


        {/* SIDEBAR FOOTER */}
        <div className="sidebar-footer">
          <p>Rooted in God.</p>
          <p>Disciplined in Growth.</p>
          <p>Established for Impact.</p>
        </div>


        {/* LOGOUT ACTION */}
        <div className="sidebar-logout">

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
              <small>End your current session</small>
            </span>

            <span className="sidebar-logout-arrow">
              →
            </span>
          </button>

        </div>

      </aside>


      {/* ======================================
          MAIN CONTENT
      ======================================= */}

      <div className="main-wrapper">

        {/* TOPBAR */}
        <header className="topbar">

          <button
            type="button"
            className="mobile-menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            ☰
          </button>

          <div className="topbar-title">
            <h1>My Workspace</h1>
            <p>Manage my life with intention.</p>
          </div>

          <div className="topbar-actions">

            {/* THEME SWITCH */}
            <button
              type="button"
              className="theme-toggle"
              onClick={() =>
                setTheme(
                  theme === "dark" ? "light" : "dark"
                )
              }
              aria-label={`Switch to ${
                theme === "dark" ? "light" : "dark"
              } mode`}
              title={`Switch to ${
                theme === "dark" ? "light" : "dark"
              } mode`}
            >
              {theme === "dark" ? "☀" : "☾"}
            </button>

          </div>

        </header>


        {/* PAGE CONTENT */}
        <main className="page-content">
          {children}
        </main>

      </div>


      {/* ======================================
          LOGOUT CONFIRMATION DIALOG
      ======================================= */}

      {showLogoutModal && (

        <div
          className="logout-backdrop"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !isLoggingOut
            ) {
              setShowLogoutModal(false);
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

            {/* CLOSE BUTTON */}
            <button
              type="button"
              className="logout-close"
              onClick={() => setShowLogoutModal(false)}
              disabled={isLoggingOut}
              aria-label="Close logout dialog"
            >
              ×
            </button>


            {/* ICON */}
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


            {/* TEXT */}
            <div className="logout-dialog-content">

              <span className="logout-eyebrow">
                SESSION MANAGEMENT
              </span>

              <h2 id="logout-title">
                Leaving your workspace?
              </h2>

              <p id="logout-description">
                Are you sure you want to sign out of
                H2M LifeOS?
              </p>

            </div>


            {/* SESSION INFORMATION */}
            <div className="logout-session-info">

              <span className="logout-session-indicator" />

              <div>
                <strong>Current session</strong>
                <small>Active · H2M LifeOS</small>
              </div>

            </div>


            {/* ACTIONS */}
            <div className="logout-dialog-actions">

              <button
                type="button"
                className="logout-stay-button"
                onClick={() => setShowLogoutModal(false)}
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


            {/* FOOTER */}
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
