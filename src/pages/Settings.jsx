import ServerProviders from "../components/ServerProviders";
import LocalAdminWorkspace from "../components/LocalAdminWorkspace";
import GlassSelect from "../components/GlassSelect";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Camera,
  Eye,
  EyeOff,
  X,
  Bot,
  Mic,
  PlugZap,
  SlidersHorizontal,
  ChevronDown,
  Check,
  Cloud,
  Database,
  KeyRound,
  ShieldCheck,
  Sparkles,
  Zap,
  Trash2,
  UserRound,
  Palette,
  ArrowUpRight,
  Info,
} from "lucide-react";
import AppShell from "../components/AppShell";
import SettingsPanel from "../components/SettingsPanel";
import AuthorIntro from "../components/AuthorIntro";
import ProfileCropper from "../components/ProfileCropper";
import { AuthorDetails, WebsiteDetails } from "../components/AboutSettings";
import AppearanceSettings from "../components/AppearanceSettings";
import { useAuth } from "../auth";
import { clearStudySessions } from "../lib/study";

const sections = [
  ["profile", "Profile", UserRound],
  ["appearance", "Appearance", Palette],
  ["workspace", "Workspace", Database],
  ["ai", "AI connections", KeyRound],
  ["drive", "Drive", Cloud],
  ["privacy", "Privacy", ShieldCheck],
  ["author", "Author", UserRound],
  ["about", "About website", Info],
];

export default function Settings() {
  const { user, updateProfile } = useAuth();
  const [params, setParams] = useSearchParams();
  const validSection = (id) =>
    id === "overview" || sections.some(([value]) => value === id);
  const [remembered, setRemembered] = useState(() => {
    try {
      const saved = sessionStorage.getItem("qzal-settings-section");
      return validSection(saved) ? saved : "profile";
    } catch {
      return "profile";
    }
  });
  const requested = params.get("section");
  const section = validSection(requested) ? requested : remembered;
  useEffect(() => {
    setRemembered(section);
    try {
      sessionStorage.setItem("qzal-settings-section", section);
    } catch {}
  }, [section]);
  function chooseSection(id, toggle = true) {
    setParams((current) => {
      const next = new URLSearchParams(current);
      next.set("section", toggle && section === id ? "overview" : id);
      return next;
    });
  }
  function sectionKeys(event, index) {
    const steps = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 };
    if (event.key in steps || event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const next =
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? sections.length - 1
            : (index + steps[event.key] + sections.length) % sections.length;
      chooseSection(sections[next][0], false);
      document
        .getElementById(`settings-tab-${sections[next][0]}`)
        ?.focus({ preventScroll: true });
      document
        .getElementById(`settings-tab-${sections[next][0]}`)
        ?.scrollIntoView({
          block: "nearest",
          inline: "nearest",
          behavior: "smooth",
        });
    }
  }
  const [name, setName] = useState(user?.name || "");
  const [cropImage, setCropImage] = useState(null);
  const fileRef = useRef(null);
  function uploadAvatar(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/"))
      return alert("Please choose an image file.");
    const reader = new FileReader();
    reader.onload = () => {
      setCropImage(reader.result);
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  function saveName() {
    const next = name.trim();
    if (next) updateProfile({ name: next });
  }

  return (
    <AppShell title="Settings" subtitle="">
      {cropImage && (
        <ProfileCropper
          src={cropImage}
          onClose={() => setCropImage(null)}
          onSave={(avatar) => {
            updateProfile({ avatar });
            setCropImage(null);
          }}
        />
      )}
      <div className="settings-minimal settings-hub">
        {section === "author" && <AuthorIntro />}
        <div
          className="settings-category-grid"
          role="tablist"
          aria-label="Settings sections"
          aria-orientation="horizontal"
        >
          {sections.map(([id, label, Icon], index) => (
            <button
              type="button"
              className="settings-category"
              role="tab"
              aria-label={label}
              key={id}
              id={`settings-tab-${id}`}
              aria-selected={section === id}
              aria-expanded={section === id}
              aria-controls="settings-panel"
              tabIndex={
                section === id || (section === "overview" && index === 0)
                  ? 0
                  : -1
              }
              data-hover-activate="true"
              onKeyDown={(event) => sectionKeys(event, index)}
              onClick={() => chooseSection(id)}
            >
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>
        <SettingsPanel section={section}>
          {(shown) => (
            <>
              {shown === "author" && <AuthorDetails />}
              {shown === "about" && <WebsiteDetails />}

              {shown === "profile" && (
                <section className="settings-section profile-section">
                  <div className="section-label">
                    <UserRound />
                    <div>
                      <h2>Profile</h2>
                      <p>Your personal details and profile photo</p>
                    </div>
                  </div>
                  <div className="profile-content">
                    <div className="profile-editor">
                      <button
                        className="profile-photo"
                        onClick={() => fileRef.current?.click()}
                        aria-label="Upload profile picture"
                      >
                        {user?.avatar ? (
                          <img src={user.avatar} alt="Profile" />
                        ) : (
                          <span>{user?.name?.[0]?.toUpperCase() || "Q"}</span>
                        )}
                        <i>
                          <Camera />
                        </i>
                      </button>
                      <input
                        ref={fileRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={uploadAvatar}
                        hidden
                      />
                      <div className="photo-copy">
                        <b>Profile picture</b>
                        <span>
                          JPG, PNG or WebP. Your photo stays in this browser.
                        </span>
                        <div>
                          <button
                            className="text-button accent"
                            onClick={() => fileRef.current?.click()}
                          >
                            Upload photo
                          </button>
                          {user?.avatar && (
                            <button
                              className="text-button danger"
                              onClick={() => updateProfile({ avatar: null })}
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="profile-fields">
                      <div className="field">
                        <label htmlFor="display-name">Display name</label>
                        <div className="inline-save">
                          <input
                            id="display-name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            onBlur={saveName}
                          />
                          <button
                            className="btn btn-outline"
                            onClick={saveName}
                          >
                            Save
                          </button>
                        </div>
                      </div>
                      <div className="field">
                        <label htmlFor="profile-email">Email address</label>
                        <input
                          id="profile-email"
                          value={user?.email || ""}
                          disabled
                        />
                        <span className="field-note">
                          Email changes are unavailable in preview mode.
                        </span>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {shown === "appearance" && <AppearanceSettings />}

              {shown === "workspace" && (
                <section className="settings-section">
                  <div className="section-label">
                    <Database />
                    <div>
                      <h2>Workspace</h2>
                      <p>Academic structure and private storage</p>
                    </div>
                  </div>
                  <div className="preference-list">
                    <div>
                      <span>
                        <b>Program</b>
                        <small>
                          Used to organize courses and learning material
                        </small>
                      </span>
                      <strong>BCA</strong>
                    </div>
                    <div>
                      <span>
                        <b>Document storage</b>
                        <small>Files and OCR text stay in this browser</small>
                      </span>
                      <strong>Local</strong>
                    </div>
                  </div>
                  <LocalAdminWorkspace />
                </section>
              )}

              {shown === "ai" && <ServerProviders />}

              {shown === "drive" && (
                <section className="settings-section">
                  <div className="section-label">
                    <Cloud />
                    <div>
                      <h2>Google Drive</h2>
                      <p>
                        Connect cloud storage for direct uploads and sharing
                      </p>
                    </div>
                  </div>
                  <div className="single-action">
                    <span>
                      Drive links work now. Direct uploads require Google OAuth
                      configuration.
                    </span>
                    <button className="btn btn-outline" disabled>
                      Connect Drive
                    </button>
                  </div>
                </section>
              )}

              {shown === "privacy" && (
                <section className="settings-section danger-zone">
                  <div className="section-label">
                    <Trash2 />
                    <div>
                      <h2>Data and privacy</h2>
                      <p>Remove learning activity from this browser</p>
                    </div>
                  </div>
                  <div className="single-action">
                    <span>
                      This permanently clears local assessments, attempts,
                      mistakes, study sessions, and favorites. Server keys,
                      documents and appearance preferences remain.
                    </span>
                    <button
                      className="btn btn-outline danger"
                      onClick={async () => {
                        if (confirm("Clear local Q-Zal learning data?")) {
                          try {
                            await clearStudySessions();
                          } catch {
                            alert(
                              "Could not clear study sessions. Please try again.",
                            );
                            return;
                          }
                          [
                            "qzal-assessments",
                            "qzal-attempts",
                            "qzal-mistakes",
                          ].forEach((key) => localStorage.removeItem(key));
                          sessionStorage.removeItem("qzal-ai-config");
                          location.reload();
                        }
                      }}
                    >
                      Clear local data
                    </button>
                  </div>
                </section>
              )}
            </>
          )}
        </SettingsPanel>
      </div>
    </AppShell>
  );
}
