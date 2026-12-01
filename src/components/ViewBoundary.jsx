import { Component } from "react";
import { RefreshCw } from "lucide-react";
// Recoverable chunk/render failure. Never clear learner storage or expose stack traces.
export default class ViewBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="view-load-error" aria-labelledby="view-error-title">
        <h1 id="view-error-title">This view couldn’t load</h1>
        <p>
          Your saved workspace has not been cleared. Check your connection, then
          reload the app.
        </p>
        <button
          className="btn btn-primary"
          type="button"
          onClick={() => window.location.reload()}
        >
          <RefreshCw /> Reload app
        </button>
      </main>
    );
  }
}
