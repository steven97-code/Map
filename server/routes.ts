import { Express, Request, Response, NextFunction } from "express";
import { db } from "./db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const JWT_SECRET = process.env.JWT_SECRET || "super-secret-ersv-key-2026";

// Middleware to verify JWT
function authenticateToken(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (token == null) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.sendStatus(403);
    (req as any).user = user;
    next();
  });
}

export function setupRoutes(app: Express) {
  // Auth Routes
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    const admin: any = db.prepare("SELECT * FROM admins WHERE email = ?").get(email);

    if (!admin) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const validPassword = bcrypt.compareSync(password, admin.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign({ id: admin.id, role: admin.role }, JWT_SECRET, {
      expiresIn: "24h",
    });

    res.json({ token });
  });

  // Public Camera Routes
  app.get("/api/cameras", (req, res) => {
    const cameras = db.prepare("SELECT * FROM cameras").all();
    res.json(cameras);
  });

  // Protected Camera Routes
  app.post("/api/cameras", authenticateToken, (req, res) => {
    const { name, area, latitude, longitude, stream_url, status, offline_reason } = req.body;
    const id = crypto.randomUUID();
    
    try {
      db.prepare(
        "INSERT INTO cameras (id, name, area, latitude, longitude, stream_url, status, offline_reason) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
      ).run(id, name, area, latitude, longitude, stream_url, status, status === "offline" ? offline_reason : null);
      
      const newCamera = db.prepare("SELECT * FROM cameras WHERE id = ?").get(id);
      res.status(201).json(newCamera);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.put("/api/cameras/:id", authenticateToken, (req, res) => {
    const { id } = req.params;
    const { name, area, latitude, longitude, stream_url, status, offline_reason } = req.body;
    
    try {
      db.prepare(
        "UPDATE cameras SET name = ?, area = ?, latitude = ?, longitude = ?, stream_url = ?, status = ?, offline_reason = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
      ).run(name, area, latitude, longitude, stream_url, status, status === "offline" ? offline_reason : null, id);
      
      const updatedCamera = db.prepare("SELECT * FROM cameras WHERE id = ?").get(id);
      if (!updatedCamera) {
        return res.status(404).json({ error: "Camera not found" });
      }
      res.json(updatedCamera);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/cameras/:id", authenticateToken, (req, res) => {
    const { id } = req.params;
    const result = db.prepare("DELETE FROM cameras WHERE id = ?").run(id);
    if (result.changes === 0) {
      return res.status(404).json({ error: "Camera not found" });
    }
    res.status(204).send();
  });
}
