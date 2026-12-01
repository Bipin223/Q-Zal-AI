import { lazy, Suspense } from "react";
import ViewBoundary from "./components/ViewBoundary";
import RouteMotion from "./components/RouteMotion";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./auth";
const ExpertDemo = lazy(() => import("./pages/ExpertDemo"));
const GettingStarted = lazy(() => import("./pages/GettingStarted"));
const Landing = lazy(() => import("./pages/Landing"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const ResourceReader = lazy(() => import("./pages/ResourceReader"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Logout = lazy(() => import("./pages/Logout"));
const Documents = lazy(() => import("./pages/Documents"));
const Assistant = lazy(() => import("./pages/Assistant"));
const Assessments = lazy(() => import("./pages/Assessments"));
const Mastery = lazy(() => import("./pages/Mastery"));
const Mistakes = lazy(() => import("./pages/Mistakes"));
const Settings = lazy(() => import("./pages/Settings"));
function Protected({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}
export default function App() {
  return (
    <>
      <RouteMotion />
      <ViewBoundary>
        <Suspense
          fallback={
            <div className="view-loading" role="status">
              <span className="view-loading-dot" aria-hidden="true" />
              Loading view…
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/signin" element={<Navigate to="/login" replace />} />
            <Route path="/signup" element={<AuthPage mode="signup" />} />
            <Route
              path="/dashboard"
              element={
                <Protected>
                  <Dashboard />
                </Protected>
              }
            />
            <Route
              path="/logout"
              element={
                <Protected>
                  <Logout />
                </Protected>
              }
            />
            <Route
              path="/learn"
              element={
                <Protected>
                  <ResourceReader />
                </Protected>
              }
            />
            <Route
              path="/documents"
              element={
                <Protected>
                  <Documents />
                </Protected>
              }
            />
            <Route
              path="/assistant"
              element={
                <Protected>
                  <Assistant />
                </Protected>
              }
            />
            <Route
              path="/assessments"
              element={
                <Protected>
                  <Assessments />
                </Protected>
              }
            />
            <Route
              path="/mastery"
              element={
                <Protected>
                  <Mastery />
                </Protected>
              }
            />
            <Route
              path="/mistakes"
              element={
                <Protected>
                  <Mistakes />
                </Protected>
              }
            />
            <Route
              path="/settings"
              element={
                <Protected>
                  <Settings />
                </Protected>
              }
            />
            <Route
              path="/getting-started"
              element={
                <Protected>
                  <GettingStarted />
                </Protected>
              }
            />
            <Route
              path="/expert-demo"
              element={
                <Protected>
                  <ExpertDemo />
                </Protected>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </ViewBoundary>
    </>
  );
}
