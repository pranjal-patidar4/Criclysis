import { useState, type FormEvent } from "react";
import "./Signup.css";
import { Link } from "react-router-dom";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE_URL}/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || data.message || "Signup failed.");
      }

      setSuccess(data.message || "Account created successfully!");
      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      if (err instanceof TypeError && err.message === "Failed to fetch") {
        setError(
          `Cannot reach the backend server (${API_BASE_URL}). Please make sure FastAPI (uvicorn) is running.`
        );
      } else {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-page">
      <header className="signup-header">
        <h2 className="signup-logo">Criclysis</h2>

        <p>
  Already have an account?
  <Link to="/login">Login</Link>
</p>
      </header>

      <main className="signup-container">
        {/* LEFT POSTER */}
        <section className="signup-hero">
          <div className="signup-decoration signup-circle-one"></div>
          <div className="signup-decoration signup-circle-two"></div>
          <div className="signup-decoration signup-circle-three"></div>

          <span className="signup-dot signup-dot-one"></span>
          <span className="signup-dot signup-dot-two"></span>
          <span className="signup-dot signup-dot-three"></span>

          <div className="signup-hero-content">
            <div className="signup-brand">
              <div className="signup-brand-icon">C</div>
              <span>CRICLYSIS</span>
            </div>

            <div className="signup-poster-content">
              <div className="signup-main-icon">
                <svg viewBox="0 0 100 100" fill="none">
                  <path
                    d="M26 70 L62 24 L73 33 L37 79 Z"
                    stroke="white"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M20 76 L34 82"
                    stroke="#D9BDFF"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="70"
                    cy="69"
                    r="13"
                    stroke="#D9BDFF"
                    strokeWidth="4"
                  />
                  <path
                    d="M64 58 L76 80 M80 63 L60 75"
                    stroke="#D9BDFF"
                    strokeWidth="2"
                  />
                </svg>
              </div>

              <div className="signup-small-line"></div>

              <h1>
                Your Cricket Journey
                <span>Starts Here.</span>
              </h1>

              <p>Analyze. Predict. Discover.</p>
            </div>

            <div className="signup-features">
              <div className="signup-feature">
                <span>01</span>
                <p>Players</p>
              </div>

              <div className="signup-feature">
                <span>02</span>
                <p>Teams</p>
              </div>

              <div className="signup-feature">
                <span>03</span>
                <p>Analytics</p>
              </div>
            </div>

            <div className="signup-hero-footer">
              <span></span>
              Explore Cricket Beyond The Numbers
            </div>
          </div>
        </section>

        {/* RIGHT SIGNUP FORM */}
        <section className="signup-form-section">
          <div className="signup-card">
            <div className="signup-icon">C</div>

            <h2>Create Account</h2>
            <p className="signup-subtitle">
              Join Criclysis and explore cricket analytics.
            </p>

            {error && <div className="signup-error">{error}</div>}
            {success && <div className="signup-success">{success}</div>}

            <form onSubmit={handleSignup}>
              <div className="signup-field">
                <label htmlFor="signup-name">Full Name</label>
                <input
                  id="signup-name"
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="signup-field">
                <label htmlFor="signup-email">Email Address</label>
                <input
                  id="signup-email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="signup-field">
                <label htmlFor="signup-password">Password</label>
                <div className="signup-password-wrapper">
                  <input
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />

                  <button
                    type="button"
                    className="signup-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="signup-field">
                <label htmlFor="signup-confirm-password">
                  Confirm Password
                </label>
                <div className="signup-password-wrapper">
                  <input
                    id="signup-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />

                  <button
                    type="button"
                    className="signup-password-toggle"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label={
                      showConfirmPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="signup-submit-btn"
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Create Account"}
              </button>
            </form>

            <div className="signup-divider">
              <span></span>
              <p>OR</p>
              <span></span>
            </div>

            <button type="button" className="signup-google-btn">
              <span className="google-letter">G</span>
              Continue with Google
            </button>

            <p className="signup-terms">
              By creating an account, you agree to our
              <a href="#terms"> Terms of Service</a> and
              <a href="#privacy"> Privacy Policy</a>.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Signup;