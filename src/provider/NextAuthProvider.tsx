import { SessionProvider } from "next-auth/react";
import React, { type ReactElement } from "react";

interface Props {
  children: React.ReactNode;
}

const demoSession = {
  user: {
    id: "demo-user",
    name: "Demo User",
    email: "demo@example.com",
    image: null,
    hasAccess: true,
    role: "ADMIN",
    isAdmin: true,
  },
  expires: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(),
};

export default function NextAuthProvider({ children }: Props): ReactElement {
  // Keep using next-auth's SessionProvider but provide a demo session so
  // client code using `useSession` continues to work in the MVP demo.
  return <SessionProvider session={demoSession as any}>{children}</SessionProvider>;
}
