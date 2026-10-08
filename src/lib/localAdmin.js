// Test identity only. This is deliberately NOT an authentication credential.
export const localAdminEnabled = import.meta.env.VITE_LOCAL_ADMIN !== "false";
export const LOCAL_ADMIN_ID = "bipin-rizal";
export const ADMIN_PROFILE_KEY = "qzal-local-admin-profile";
export function adminProfile(value = {}) {
  const avatar =
    value.avatar === ""
      ? ""
      : typeof value.avatar === "string" &&
          (/^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(
            value.avatar,
          ) ||
            value.avatar === "/bipin-author.webp") &&
          value.avatar.length < 3 * 1024 * 1024
        ? value.avatar
        : "/bipin-author.webp";
  return {
    id: LOCAL_ADMIN_ID,
    role: "local-admin",
    localOnly: true,
    name:
      typeof value.name === "string" && value.name.trim()
        ? value.name.slice(0, 160)
        : "Bipin Rizal",
    email: "",
    avatar,
  };
}
export function readAdminProfile() {
  try {
    return adminProfile(
      JSON.parse(localStorage.getItem(ADMIN_PROFILE_KEY)) || {},
    );
  } catch {
    return adminProfile();
  }
}
export const isLocalAdmin = (user) =>
  user?.id === LOCAL_ADMIN_ID &&
  user?.role === "local-admin" &&
  user?.localOnly === true;
