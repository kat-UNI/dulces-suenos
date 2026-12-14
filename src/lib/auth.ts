import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "@/db";
import { users, accounts, sessions, verificationTokens } from "@/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }) as any,
  session: { strategy: "jwt" },
  trustHost: true,
  pages: { signIn: "/cuenta/ingresar" },
  providers: [
    Credentials({
      name: "credentials",
      credentials: { email: {}, password: {} },
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;
        const [user] = await db.select().from(users).where(eq(users.email, parsed.data.email)).limit(1);
        if (!user || !user.passwordHash) return null;
        const ok = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!ok) return null;
        return { id: user.id, name: user.name, email: user.email, image: user.image, role: user.role };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = (user as any).id;
        token.role = (user as any).role ?? "customer";
      }
      // refresh role from db
      if (token.email) {
        const [dbUser] = await db.select({ id: users.id, role: users.role }).from(users).where(eq(users.email, token.email)).limit(1);
        if (dbUser) { token.id = dbUser.id; token.role = dbUser.role; }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id as string;
        (session.user as any).role = (token.role as string) || "customer";
      }
      return session;
    },
    async redirect({ url, baseUrl, user }: any) {
      try {
        const target = new URL(url, baseUrl);
        if (target.origin !== new URL(baseUrl).origin) return baseUrl;
        const role = (user as any)?.role;
        const destination = `${target.pathname}${target.search}${target.hash}`;
        if (role === "admin") {
          return target.pathname.startsWith("/admin") ? `${baseUrl}${destination}` : `${baseUrl}/admin`;
        }
        if (role === "customer" && target.pathname.startsWith("/admin")) {
          return `${baseUrl}/cuenta/perfil`;
        }
        return `${baseUrl}${destination}`;
      } catch {
        return baseUrl;
      }
    },
  },
});
