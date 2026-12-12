// MOCK: Frontend-only admin authentication helper.
// Stage 2 will replace this with real session cookies / JWT / NextAuth.

const ADMIN_SESSION_KEY = "deskcraft_admin_session";

export type AdminSession = {
  email: string;
  name: string;
  loggedInAt: string;
};

export function getExpectedAdminCredentials(): {
  email: string;
  password: string;
} {
  return {
    email: process.env.NEXT_PUBLIC_ADMIN_EMAIL || "admin@deskcraft.pk",
    password:
      process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "deskcraft-admin-2026",
  };
}

export function verifyMockAdminLogin(email: string, password: string): boolean {
  const expected = getExpectedAdminCredentials();
  return (
    email.trim().toLowerCase() === expected.email.trim().toLowerCase() &&
    password === expected.password
  );
}

export function setAdminSession(email: string): AdminSession {
  const session: AdminSession = {
    email,
    name: "Store Owner",
    loggedInAt: new Date().toISOString(),
  };
  if (typeof window !== "undefined") {
    localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
  }
  return session;
}

export function getAdminSession(): AdminSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminSession;
    return parsed?.email ? parsed : null;
  } catch {
    return null;
  }
}

export function clearAdminSession(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(ADMIN_SESSION_KEY);
  }
}

