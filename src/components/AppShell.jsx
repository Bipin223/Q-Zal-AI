import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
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
  Compass,
} from "lucide-react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import ProfileMenu from "./ProfileMenu";
import FloatingScrollArea from "./FloatingScrollArea";
import SidebarNav from "./SidebarNav";
import { useAuth } from "../auth";
import { useHoverMode } from "../lib/hoverMode";
const nav = [
  ["Library", "/dashboard", Files],
  ["Study", "/assistant", Bot],
  ["Practice", "/assessments", ClipboardCheck],
  ["Progress", "/mastery", Target],
  ["Revision", "/mistakes", BookOpenCheck],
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
  const { pathname } = useLocation();
  const HeadingIcon =
    {
      "/dashboard": Files,
      "/documents": Files,
      "/learn": BookOpenCheck,
      "/assistant": Bot,
      "/assessments": ClipboardCheck,
      "/mastery": Target,
      "/mistakes": BookOpenCheck,
      "/settings": Settings,
      "/getting-started": Compass,
    }[pathname] || BookOpenCheck;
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
  const [mobileLayout, setMobileLayout] = useState(
    () => window.matchMedia("(max-width: 900px)").matches,
  );
  const sidebarRef = useRef(null),
    mobileTrigger = useRef(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 900px)");
    const change = () => {
      setMobileLayout(media.matches);
      if (!media.matches) setMobileOpen(false);
    };
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    document.title = `${title || "Workspace"} · Q-ZAL`;
  }, [title]);
  useEffect(() => {
    if (!mobileOpen || !mobileLayout) return;
    const panel = sidebarRef.current;
    const controls = () =>
      [
        ...panel.querySelectorAll(
          'a[href],button:not([disabled]),[tabindex="0"]',
        ),
      ].filter((el) => el.getClientRects().length);
    controls()[0]?.focus();
    function keys(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileOpen(false);
      }
      if (event.key === "Tab") {
        const items = controls(),
          first = items[0],
          last = items.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    }
    panel.addEventListener("keydown", keys);
    return () => {
      panel.removeEventListener("keydown", keys);
      mobileTrigger.current?.focus();
    };
  }, [mobileOpen, mobileLayout]);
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
      <a
        className="skip-link"
        href="#workspace-main"
        onClick={() => document.getElementById("workspace-main")?.focus()}
      >
        Skip to content
      </a>
      <div
        className="shell-overlay"
        aria-hidden="true"
        onClick={() => setMobileOpen(false)}
      />
      <aside
        ref={sidebarRef}
        id="workspace-navigation"
        className="unified-sidebar"
        inert={mobileLayout && !mobileOpen}
        role={mobileLayout && mobileOpen ? "dialog" : undefined}
        aria-modal={mobileLayout && mobileOpen ? true : undefined}
        aria-label="Workspace navigation"
      >
        <div className="sidebar-brand">
          <Logo />
          {mobileLayout && mobileOpen && (
            <button
              type="button"
              className="shell-toggle sidebar-close"
              aria-label="Close sidebar"
              onClick={() => setMobileOpen(false)}
            >
              <X />
            </button>
          )}
        </div>
        <SidebarNav
          items={nav}
          hoverEnabled={hoverEnabled}
          collapsed={collapsed}
          mobileOpen={mobileOpen}
          onNavigate={() => setMobileOpen(false)}
        />
        <div className="sidebar-bottom">
          <Link
            to="/getting-started"
            title="Getting started"
            data-hover-activate="false"
          >
            <Compass aria-hidden="true" />
            <span>Getting started</span>
          </Link>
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
      <main
        className="unified-main"
        id="workspace-main"
        tabIndex={-1}
        inert={mobileLayout && mobileOpen}
      >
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
              ref={mobileTrigger}
              className="shell-toggle mobile-toggle"
              aria-controls="workspace-navigation"
              onClick={() => setMobileOpen(true)}
              aria-label="Open sidebar"
              aria-expanded={mobileOpen}
            >
              <Menu />
            </button>
            <span className="topbar-email">
              {user?.role === "local-admin"
                ? "Bipin · Local admin"
                : user?.email}
            </span>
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
                  <h1>
                    <HeadingIcon aria-hidden="true" />
                    {title}
                  </h1>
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
                  <h1>
                    <HeadingIcon aria-hidden="true" />
                    {title}
                  </h1>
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
