import { createContext, useContext, useMemo, useState } from "react";
import {
  adminProfile,
  readAdminProfile,
  ADMIN_PROFILE_KEY,
  isLocalAdmin,
  localAdminEnabled,
} from "./lib/localAdmin";
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("qzal-user"));
    } catch {
      return null;
    }
  });
  const value = useMemo(
    () => ({
      user,
      signIn(email, name = "Learner") {
        const next = { email, name };
        localStorage.setItem("qzal-user", JSON.stringify(next));
        setUser(next);
        return next;
      },
      enterLocalAdmin() {
        if (!localAdminEnabled)
          throw new Error("Local admin testing is disabled.");
        const next = readAdminProfile();
        localStorage.setItem(ADMIN_PROFILE_KEY, JSON.stringify(next));
        localStorage.setItem("qzal-user", JSON.stringify(next));
        setUser(next);
        return next;
      },
      updateProfile(changes) {
        const next = isLocalAdmin(user)
          ? adminProfile({ ...user, ...changes })
          : { ...user, ...changes };
        if (isLocalAdmin(next))
          localStorage.setItem(ADMIN_PROFILE_KEY, JSON.stringify(next));
        localStorage.setItem("qzal-user", JSON.stringify(next));
        setUser(next);
      },
      signOut() {
        localStorage.removeItem("qzal-user");
        setUser(null);
      },
    }),
    [user],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
