import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express, Request, Response, NextFunction } from "express";
import session from "express-session";
import { storage } from "./storage";
import { comparePasswords, hashPassword } from "./dbStorage";
import { loginSchema, passwordChangeSchema, User } from "@shared/schema";
import crypto from "crypto";

declare global {
  namespace Express {
    // Define the User interface for Express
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

// Generate a random session secret
const SESSION_SECRET = process.env.SESSION_SECRET || 
  crypto.randomBytes(32).toString('hex');

export function setupAuth(app: Express) {
  const sessionSettings: session.SessionOptions = {
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: storage.sessionStore,
    cookie: {
      // Always allow non-secure cookies for demonstration purposes in this project
      secure: false,
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    }
  };

  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user) {
          return done(null, false, { message: "Invalid username or password" });
        }
        
        // For development, check plain text passwords for MemStorage
        let isValid = false;
        
        // For development environment and simplicity, allow direct password matching
        // with a fallback to proper password hashing check
        if (process.env.NODE_ENV === 'development' && user.password === password) {
          isValid = true;
        } else {
          try {
            // Try to use proper password comparison if password is hashed
            isValid = await comparePasswords(password, user.password);
          } catch (error) {
            console.error("Password comparison error:", error);
            return done(null, false, { message: "Invalid username or password" });
          }
        }
        
        if (!isValid) {
          return done(null, false, { message: "Invalid username or password" });
        }
        
        // Update last login time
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

  // Auth routes
  app.post("/api/login", (req, res, next) => {
    const result = loginSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        message: "Invalid request",
        errors: result.error.errors,
      });
    }

    passport.authenticate("local", (err: Error, user: User, info: { message: string }) => {
      if (err) {
        return next(err);
      }
      if (!user) {
        return res.status(401).json({ message: info.message });
      }
      req.login(user, (err) => {
        if (err) {
          return next(err);
        }
        
        // Don't send the password to the client
        const { password, ...userWithoutPassword } = user;
        return res.json(userWithoutPassword);
      });
    })(req, res, next);
  });

  app.post("/api/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) {
        return next(err);
      }
      res.sendStatus(200);
    });
  });

  app.get("/api/user", (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    // Don't send the password to the client
    const { password, ...userWithoutPassword } = req.user as User;
    res.json(userWithoutPassword);
  });
  
  // Admin routes - require admin role
  app.post("/api/admin/change-password", async (req, res, next) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    const user = req.user as User;
    
    const result = passwordChangeSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        message: "Invalid request",
        errors: result.error.errors,
      });
    }
    
    const { currentPassword, newPassword } = result.data;
    
    try {
      // Verify current password
      const isValid = await comparePasswords(currentPassword, user.password);
      if (!isValid) {
        return res.status(401).json({ message: "Current password is incorrect" });
      }
      
      // Hash new password and update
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
  
  // Seed initial admin users if the database is empty
  if (storage.seedAdminUsers) {
    storage.seedAdminUsers().catch(console.error);
  }
}

// Middleware to check if the user is authenticated and is an admin
export function isAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Not authenticated" });
  }
  
  const user = req.user as User;
  if (user.role !== "admin") {
    return res.status(403).json({ message: "Not authorized" });
  }
  
  next();
}