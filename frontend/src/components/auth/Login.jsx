
import { useState } from "react";
import "./Login.css";

// ==========================================
// H2M LIFE OS - AUTHENTICATION CONFIGURATION
// ==========================================

const secretkey = "1234.";

// ==========================================
// LOGIN COMPONENT
// ==========================================

function Login({ onLogin }) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Handle login submission
  const handleLogin = (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    // Validate empty password
    if (!password.trim()) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);

    // Verify password
    if (password === secretkey) {
      onLogin();
    } else {
      setError("Incorrect password. Please try again.");
      setPassword("");
      setLoading(false);
    }
  };

  // Handle password visibility
  const togglePasswordVisibility = () => {
    setShowPassword((previous) => !previous);
  };

  return (
    <main className="login-page">

      {/* Background effects */}
      <div className="login-background">
        <div className="login-orb login-orb-one"></div>
        <div className="login-orb login-orb-two"></div>
      </div>

      {/* Login card */}
      <section className="login-card">

        {/* Logo */}
       <div className="login-logo">
  <img
    src="/logos/h2mlogo_w.jpg"
    alt="H2M Logo"
    className="login-logo-image"
  />
</div>

        {/* Heading */}
        <div className="login-heading">
          <p className="login-label">H2M LIFE OS</p>

          <h1>Welcome back.</h1>

          <p>
            Enter your password to access your personal workspace.
          </p>
        </div>

        {/* Login form */}
        <form onSubmit={handleLogin}>

          <label htmlFor="login-password">
            Password
          </label>

          {/* Password input */}
          <div className="password-input-wrapper">

            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              autoComplete="current-password"
              autoFocus
              disabled={loading}
              required
            />

            {/* Show / Hide password */}
            <button
              type="button"
              className="password-toggle"
              onClick={togglePasswordVisibility}
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
              disabled={loading}
            >
              {showPassword ? "Hide" : "Show"}
            </button>

          </div>

          {/* Error message */}
          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}

          {/* Submit button */}
          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading ? "Verifying..." : "Login"}

            <span>→</span>
          </button>

        </form>

        {/* Footer */}
        <div className="login-footer">
          <span className="login-status-dot"></span>

          <p>
            Personal workspace · Protected access
          </p>
        </div>

      </section>

      {/* Copyright */}
      <p className="login-copyright">
        © {new Date().getFullYear()} H2M · Hope to Millions
      </p>

    </main>
  );
}

export default Login;
