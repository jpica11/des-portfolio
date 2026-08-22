import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express, Request, Response, NextFunction } from "express";
import session from "express-session";
import rateLimit from "express-rate-limit";
import { storage } from "./storage";
import { comparePasswords, hashPassword } from "./dynamoStorage";
import { loginSchema, passwordChangeSchema, User } from "@shared/schema";

declare global {
  namespace Express {
    interface User {
      id: number;
      username: string;
      password: string;
      role: string;
      name: string | null;
      email: string | null;
      created_at: Date;
      last_login: Date | null;
    }
  }
}

// ── Rate limiters ─────────────────────────────────────────────────────────────

/**
 * Login endpoint: 10 attempts per 15 minutes per IP.
 * Intentionally strict to slow brute-force attacks.
 */
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many login attempts. Please wait 15 minutes and try again." },
});

/**
 * Contact form: 5 submissions per hour per IP.
 * Prevents spam without blocking legitimate users.
 */
export const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many messages sent. Please try again later." },
});

// ── Session setup ─────────────────────────────────────────────────────────────

export function setupAuth(app: Express) {
  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    store: storage.sessionStore,
    name: "sid", // Don't use the default "connect.sid" name — less fingerprinting
    cookie: {
      secure: process.env.NODE_ENV === "production", // HTTPS-only in prod
      httpOnly: true,   // Not accessible via JS — prevents XSS session theft
      sameSite: "lax",  // CSRF protection for cross-site navigations
      maxAge: 8 * 60 * 60 * 1000, // 8 hours
    },
  };

  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  // ── Passport strategy ───────────────────────────────────────────────────────

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);

        // Always run comparePasswords even when user is not found to prevent
        // timing-based username enumeration attacks.
        const DUMMY_HASH =
          "0000000000000000000000000000000000000000000000000000000000000000.00000000000000000000000000000000";

        const isValid = user
          ? await comparePasswords(password, user.password)
          : await comparePasswords(password, DUMMY_HASH).catch(() => false);

        if (!user || !isValid) {
          // Same message for both "no user" and "wrong password" — no enumeration
          return done(null, false, { message: "Invalid username or password" });
        }

        if (storage.updateUserLastLogin) {
          await storage.updateUserLastLogin(user.id);
        }

        return done(null, user);
      } catch (error) {
        return done(error);
      }
    })
  );

  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });

  // ── Auth routes ─────────────────────────────────────────────────────────────

  // Rate-limited login
  app.post("/api/login", loginLimiter, (req, res, next) => {
    const result = loginSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid request" });
    }

    passport.authenticate(
      "local",
      (err: Error, user: User, info: { message: string }) => {
        if (err) return next(err);
        if (!user) return res.status(401).json({ message: info?.message ?? "Invalid credentials" });

        req.login(user, (err) => {
          if (err) return next(err);
          const { password, ...safe } = user;
          return res.json(safe);
        });
      }
    )(req, res, next);
  });

  app.post("/api/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      req.session.destroy(() => {
        res.clearCookie("sid");
        res.sendStatus(200);
      });
    });
  });

  // Returns the current user — used by the client to check session state.
  // Only returns non-sensitive fields.
  app.get("/api/user", (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const { password, ...safe } = req.user as User;
    res.json(safe);
  });

  // ── Admin-only auth routes ──────────────────────────────────────────────────

  app.post("/api/admin/change-password", isAdmin, async (req, res, next) => {
    const user = req.user as User;

    const result = passwordChangeSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid request" });
    }

    const { currentPassword, newPassword } = result.data;

    try {
      const isValid = await comparePasswords(currentPassword, user.password);
      if (!isValid) {
        return res.status(401).json({ message: "Current password is incorrect" });
      }

      const hashedPassword = await hashPassword(newPassword);

      if (!storage.updateUserPassword) {
        return res.status(500).json({ message: "Password change not supported" });
      }

      await storage.updateUserPassword(user.id, hashedPassword);
      res.json({ message: "Password changed successfully" });
    } catch (error) {
      next(error);
    }
  });

  // Seed initial admin users on startup
  if (storage.seedAdminUsers) {
    storage.seedAdminUsers().catch(console.error);
  }
}

// ── Authorization middleware ──────────────────────────────────────────────────

/**
 * isAdmin — server-side enforcement of the admin role.
 *
 * This is the authoritative access control check. Every route that mutates
 * data or exposes private information must use this middleware.
 *
 * RBAC model:
 *   role = "admin"  → full CMS access (content, settings, messages)
 *
 * To grant a business user access to the admin portal, set their role to
 * "admin" in the database. No code changes are required.
 *
 * If finer-grained roles are needed later (e.g. "editor" who can write posts
 * but not change settings), add a second middleware here and apply it to the
 * appropriate routes.
 */
export function isAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  const user = req.user as User;
  if (user.role !== "admin") {
    return res.status(403).json({ message: "Forbidden" });
  }

  next();
}
