// Dev shim for authentication — provides a fake session for demo builds.
// This removes dependency on NextAuth and Google for the MVP demo.

import { NextResponse } from "next/server";

type DemoUser = {
  id: string;
  name: string;
  email?: string | null;
  image?: string | null;
  hasAccess?: boolean;
  role?: string;
  isAdmin?: boolean;
};

const demoUser: DemoUser = {
  id: "demo-user",
  name: "Demo User",
  email: "demo@example.com",
  image: null,
  hasAccess: true,
  role: "ADMIN",
  isAdmin: true,
};

export async function auth() {
  // Return a session-like object used across the app
  return {
    user: demoUser,
    expires: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(),
  };
}

// `handlers` kept for compatibility; some code may import `handlers` from auth
export const handlers = {
  // Minimal handler that can be used in routes if necessary
  async GET() {
    return NextResponse.json({ ok: true });
  },
};

export async function signIn() {
  // noop for demo
  return true;
}

export async function signOut() {
  // noop for demo
  return true;
}

export default null as unknown as { auth: typeof auth };
