import { afterLoginPath } from "../lib/beginnerGuide";
import { localAdminEnabled } from "../lib/localAdmin";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Logo } from "../components/Logo";
import { ThemeToggle } from "../components/ThemeToggle";
import { useAuth } from "../auth";
export default function AuthPage({ mode }) {
  const signup = mode === "signup";
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { signIn, enterLocalAdmin } = useAuth();
  const nav = useNavigate();
  function submit(e) {
    e.preventDefault();
    if (!email.includes("@")) return setError("Enter a valid email address.");
    if (password.length < 8)
      return setError("Password must contain at least 8 characters.");
    const learner = signIn(email, name || email.split("@")[0]);
    nav(afterLoginPath(learner));
  }
  function adminAccess() {
    try {
      const learner = enterLocalAdmin();
      nav(afterLoginPath(learner));
    } catch {
      setError(
        "Browser storage is unavailable. Allow local storage and try again.",
      );
    }
  }
  return (
    <main className="auth-page">
      <Link className="auth-home-floating" to="/" aria-label="Return home">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="m3 11 9-8 9 8" />
          <path d="M5 10v10h14V10M9 20v-6h6v6" />
        </svg>
        <span>Home</span>
      </Link>
      <section className="auth-shell">
        <div className="auth-form">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Logo />
            <ThemeToggle />
          </div>
          <h1>{signup ? "Create your workspace" : "Welcome back"}</h1>
          <p>
            {signup
              ? "Start with your academic profile. Add subjects and documents next."
              : "Continue your learning path and pick up where you stopped."}
          </p>
          <form onSubmit={submit}>
            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}
            {signup && (
              <div className="field">
                <label htmlFor="name">Full name</label>
                <input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  required
                />
              </div>
            )}
            <div className="field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                minLength="8"
                required
              />
            </div>
            {!signup && (
              <div className="auth-meta">
                <label>
                  <input type="checkbox" /> Remember me
                </label>
                <a href="#">Forgot password?</a>
              </div>
            )}
            <button type="submit" className="btn btn-primary">
              {signup ? "Create free account" : "Sign in to Q-Zal"}
            </button>
          </form>
          {!signup && localAdminEnabled && (
            <div className="preview-access local-admin-entry">
              <div>
                <b>Local admin</b>
                <span>Testing only · no password protection</span>
              </div>
              <p>
                Open Bipin Rizal’s workspace. On a new address, restore your
                backup in Settings → Workspace.
              </p>
              <button
                type="button"
                className="btn btn-outline"
                data-hover-activate="false"
                onClick={adminAccess}
              >
                Continue as local admin
              </button>
            </div>
          )}
          <div className="auth-switch">
            {signup ? "Already have an account?" : "New to Q-Zal AI?"}{" "}
            <Link to={signup ? "/login" : "/signup"}>
              {signup ? "Sign in" : "Create an account"}
            </Link>
          </div>
        </div>
        <aside className="auth-art">
          <span className="eyebrow">
            <i className="dot" />
            {signup ? "Start with one document" : "Your study system"}
          </span>
          <h2>
            {signup
              ? "Make your next revision session count."
              : "Return to your next best learning step."}
          </h2>
          <p>
            {signup
              ? "Explain difficult material, test yourself, and build a path from the results."
              : "Your recent material, mistakes, and mastery are ready when you are."}
          </p>
          <div className="auth-mini">
            <div className="auth-mini-row">
              <b>{signup ? "Your first learning path" : "Database systems"}</b>
              <span>{signup ? "Ready in minutes" : "74% mastered"}</span>
            </div>
            <div className="auth-progress">
              <i style={{ width: signup ? "45%" : "74%" }} />
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}
