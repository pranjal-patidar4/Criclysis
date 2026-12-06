import "./Signup.css";
import { useState, type FormEvent } from "react";

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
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

    try {
      setLoading(true);

      const response = await fetch("http://127.0.0.1:8000/signup", {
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
        throw new Error(data.detail || "Signup failed.");
      }

      if (data.message === "Email already registered") {
        setError("This email is already registered.");
        return;
      }

      setSuccess("Signup successful! You can now login.");

    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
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
          <a href="/login"> Login</a>
        </p>
      </header>

      <main className="signup-container">

        <section className="signup-hero">
          <div className="hero-content">
            <h1>Join Criclysis Today!</h1>
            <h3>Analyze. Predict. Enjoy.</h3>
          </div>

          <img
            src="/images/signup-player.png"
            alt="Cricket Player"
            className="signup-player"
          />
        </section>

        <section className="signup-form-section">
          <div className="signup-card">

            <div className="signup-icon">C</div>

            <h1>Create Your Account</h1>

            <p className="signup-subtitle">
              Sign up to start analyzing cricket data
            </p>

            {error && <p style={{ color: "red" }}>{error}</p>}
            {success && <p style={{ color: "green" }}>{success}</p>}

            <form onSubmit={handleSignup}>

              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label>Password</label>
              <input
                type="password"
                placeholder="Create password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <label>Confirm Password</label>
              <input
                type="password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />

              <button
                type="submit"
                className="signup-button"
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Sign Up"}
              </button>

            </form>

            <div className="signup-divider">
              <span>OR</span>
            </div>

            <button className="google-signup" type="button">
              Sign up with Google
            </button>

            <p className="signup-terms">
              By signing up, you agree to our
              <a href="#"> Terms</a> and
              <a href="#"> Privacy Policy</a>.
            </p>

          </div>
        </section>

      </main>
    </div>
  );
}

export default Signup;