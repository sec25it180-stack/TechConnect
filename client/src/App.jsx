
import React, { useState } from "react";
import AdminDashboard from "./AdminDashboard";
import Comments from "./Comments";
import Dashboard from "./Dashboard";
import "./App.css";

function App() {
  const [page, setPage] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(
        "http://https://techconnect-backend-t6n6.onrender.com/api/signup",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        alert("Registration successful!");
        setName("");
        setEmail("");
        setPassword("");
        setPage("login");
      } else {
        alert(data.message || "Registration failed");
      }
    } catch {
      alert("Cannot connect to backend!");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setCurrentUser(data.user);
        setPage("dashboard");
      } else {
        alert(data.message || "Login failed");
      }
    } catch {
      alert("Cannot connect to backend!");
    } finally {
      setLoading(false);
    }
  };

  if (page === "dashboard") {
    return (
      <Dashboard
        user={currentUser}
        onLogout={() => {
          setCurrentUser(null);
          setPage("login");
        }}
      />
    );
  }

  if (page === "admin") return <AdminDashboard />;
  if (page === "comments") return <Comments />;

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-brand">
          <div className="brand-icon">TC</div>
          <h1>TechConnect</h1>
          <p>Connect. Share. Grow Together.</p>
        </div>

        <div className="auth-tabs">
          <button
            className={page === "login" ? "active" : ""}
            onClick={() => setPage("login")}
          >
            Login
          </button>

          <button
            className={page === "signup" ? "active" : ""}
            onClick={() => setPage("signup")}
          >
            Sign Up
          </button>
        </div>

        {page === "login" && (
          <form className="auth-form" onSubmit={handleLogin}>
            <h2>Welcome Back!</h2>
            <p className="form-subtitle">
              Login to continue your learning journey.
            </p>

            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="show-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <div className="form-options">
              <label className="remember-option">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                Remember Me
              </label>
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login to TechConnect →"}
            </button>

            <p className="auth-footer">
              Don't have an account?{" "}
              <button type="button" onClick={() => setPage("signup")}>
                Create Account
              </button>
            </p>
          </form>
        )}

        {page === "signup" && (
          <form className="auth-form" onSubmit={handleSignup}>
            <h2>Create Account</h2>
            <p className="form-subtitle">
              Join our technology learning community.
            </p>

            <label>Full Name</label>
            <input
              type="text"
              placeholder="Enter your name"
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
            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="show-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Registering..." : "Create Account →"}
            </button>

            <p className="auth-footer">
              Already have an account?{" "}
              <button type="button" onClick={() => setPage("login")}>
                Login
              </button>
            </p>
          </form>
        )}

      </div>
    </div>
  );
}

export default App;
