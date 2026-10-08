import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  Files,
  Bot,
  ClipboardCheck,
  Target,
  BookOpenCheck,
  Settings,
  Menu,
  Bell,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  MousePointer2,
  X,
} from "lucide-react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import ProfileMenu from "./ProfileMenu";
import FloatingScrollArea from "./FloatingScrollArea";
import SidebarNav from "./SidebarNav";
import { useAuth } from "../auth";
import { useHoverMode } from "../lib/hoverMode";
const nav = [
  ["Overview", "/dashboard", LayoutDashboard],
  ["My documents", "/documents", Files],
  ["AI assistant", "/assistant", Bot],
  ["Assessments", "/assessments", ClipboardCheck],
  ["Mastery", "/mastery", Target],
  ["Mistake notebook", "/mistakes", BookOpenCheck],
  ["Settings", "/settings", Settings],
];
export default function AppShell({
  title,
  subtitle,
  actions,
  headerContent,
  children,
  className = "",
}) {
  const { user } = useAuth();
  const [hoverEnabled, toggleHover] = useHoverMode();
  const [switchMotion, setSwitchMotion] = useState(false);
  const switchTimer = useRef(null);
  useEffect(() => () => clearTimeout(switchTimer.current), []);
  function changeHover() {
    toggleHover();
    setSwitchMotion(true);
    clearTimeout(switchTimer.current);
    switchTimer.current = setTimeout(() => setSwitchMotion(false), 240);
  }
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem("qzal-sidebar-collapsed") === "1",
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notificationsRef = useRef(null);
  const bellRef = useRef(null);
  useEffect(() => {
    if (!notificationsOpen) return;
    function outside(event) {
      if (!notificationsRef.current?.contains(event.target))
        setNotificationsOpen(false);
    }
    function escape(event) {
      if (event.key === "Escape") {
        setNotificationsOpen(false);
        bellRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [notificationsOpen]);
  function toggle() {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem("qzal-sidebar-collapsed", next ? "1" : "0");
  }
  return (
    <div
      className={`unified-shell ${className} ${collapsed ? "sidebar-collapsed" : ""} ${mobileOpen ? "mobile-sidebar-open" : ""}`}
    >
      <div className="shell-overlay" onClick={() => setMobileOpen(false)} />
      <aside className="unified-sidebar">
        <div className="sidebar-brand">
          <Logo />
        </div>
        <SidebarNav
          items={nav}
          hoverEnabled={hoverEnabled}
          collapsed={collapsed}
          mobileOpen={mobileOpen}
          onNavigate={() => setMobileOpen(false)}
        />
        <div className="sidebar-bottom">
          <button
            type="button"
            className={`hover-mode-toggle${switchMotion ? " switch-changed" : ""}`}
            role="switch"
            aria-checked={hoverEnabled}
            aria-label="Hover mode"
            title={`Hover ${hoverEnabled ? "on" : "off"}`}
            onClick={changeHover}
          >
            <MousePointer2 aria-hidden="true" />
            <i className="hover-mode-dot" aria-hidden="true" />
            <span>
              Hover mode <small>{hoverEnabled ? "On" : "Off"}</small>
            </span>
          </button>
          <Link to="/logout" title={collapsed ? "Log out" : undefined}>
            <LogOut aria-hidden="true" />
            <span>Log out</span>
          </Link>
        </div>
      </aside>
      <main className="unified-main">
        <header className="unified-topbar">
          <div className="topbar-left">
            <button
              className="shell-toggle desktop-toggle"
              onClick={toggle}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
            </button>
            <button
              className="shell-toggle mobile-toggle"
              onClick={() => setMobileOpen(true)}
              aria-label="Open sidebar"
              aria-expanded={mobileOpen}
            >
              <Menu />
            </button>
            <span className="topbar-email">{user?.role === "local-admin" ? "Bipin · Local admin" : user?.email}</span>
          </div>
          <div className="topbar-right">
            <div className="notifications-anchor" ref={notificationsRef}>
              <button
                ref={bellRef}
                className="topbar-icon"
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                aria-controls="workspace-notifications"
                onClick={() => {
                  setProfileOpen(false);
                  setNotificationsOpen((v) => !v);
                }}
              >
                <Bell aria-hidden="true" />
              </button>
              {notificationsOpen && (
                <section
                  id="workspace-notifications"
                  className="notifications-popover"
                  aria-label="Notifications"
                >
                  <div className="notifications-heading">
                    <h2>Notifications</h2>
                    <button
                      className="topbar-icon"
                      onClick={() => {
                        setNotificationsOpen(false);
                        bellRef.current?.focus();
                      }}
                      aria-label="Close notifications"
                    >
                      <X />
                    </button>
                  </div>
                  <div className="notifications-empty">
                    <Bell aria-hidden="true" />
                    <h3>No notifications yet</h3>
                    <p>
                      Live notifications are not connected in this local
                      preview.
                    </p>
                  </div>
                </section>
              )}
            </div>
            <ProfileMenu
              user={user}
              open={profileOpen}
              onOpenChange={(open) => {
                setProfileOpen(open);
                if (open) setNotificationsOpen(false);
              }}
            />
            <ThemeToggle />
          </div>
        </header>
        {className.includes("study-workspace") ? (
          <FloatingScrollArea
            className="workspace-scroll-area"
            viewportClassName="unified-scroll"
            viewportLabel="Assistant page"
            label="Page scroll position"
          >
            <div className="unified-content">
              <div className="page-heading">
                <div>
                  <h1>{title}</h1>
                  {subtitle && <p>{subtitle}</p>}
                </div>
                {headerContent && (
                  <div className="page-heading-content">{headerContent}</div>
                )}
                {actions && <div className="page-actions">{actions}</div>}
              </div>
              {children}
            </div>
          </FloatingScrollArea>
        ) : (
          <div className="unified-scroll">
            <div className="unified-content">
              <div className="page-heading">
                <div>
                  <h1>{title}</h1>
                  {subtitle && <p>{subtitle}</p>}
                </div>
                {headerContent && (
                  <div className="page-heading-content">{headerContent}</div>
                )}
                {actions && <div className="page-actions">{actions}</div>}
              </div>
              {children}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
