import "dotenv/config";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import express from "express";
import type { NextFunction, Request, Response } from "express";

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === "production";
const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, "data");
const UPLOADS_DIR = path.resolve(DATA_DIR, "uploads");
const AUTH_FILE = path.resolve(DATA_DIR, "admin-auth.json");
const CONTENT_FILE = path.resolve(DATA_DIR, "cms-content.json");
const PORTFOLIO_SEED = path.resolve(ROOT_DIR, "src", "data", "portfolio.json");
const BLOGS_SEED = path.resolve(ROOT_DIR, "src", "data", "blogs.json");

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString("hex");

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

const ALLOWED_IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif"]);
const ALLOWED_FILE_EXTS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".pdf",
  ".txt",
  ".md",
  ".csv",
  ".json",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".ppt",
  ".pptx",
  ".zip",
  ".stl",
  ".step",
  ".stp",
  ".dxf",
  ".py",
  ".ipynb",
  ".ino",
]);

const MIME_MAP: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".pdf": "application/pdf",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".csv": "text/csv; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".doc": "application/msword",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls": "application/vnd.ms-excel",
  ".xlsx":
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".ppt": "application/vnd.ms-powerpoint",
  ".pptx":
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".zip": "application/zip",
  ".stl": "application/octet-stream",
  ".step": "application/octet-stream",
  ".stp": "application/octet-stream",
  ".dxf": "application/dxf",
  ".py": "text/plain; charset=utf-8",
  ".ipynb": "application/json; charset=utf-8",
  ".ino": "text/plain; charset=utf-8",
};

interface StoredAdminAuth {
  adminName: string;
  passwordHash: string;
  updatedAt: string;
}

interface AuthRequest extends Request {
  adminUser?: string;
}

function ensureStorageDirs(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function readJsonSafe<T>(filePath: string): T | null {
  try {
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJsonAtomic(filePath: string, data: unknown): void {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = path.resolve(
    dir,
    `.${path.basename(filePath)}.${crypto.randomUUID()}.tmp`
  );
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpPath, filePath);
}

function ensureInitialContent(): { portfolio: unknown; blogs: unknown } {
  const existing = readJsonSafe<{ portfolio: unknown; blogs: unknown }>(
    CONTENT_FILE
  );
  if (existing && existing.portfolio && Array.isArray(existing.blogs)) {
    return existing;
  }
  const portfolio = readJsonSafe<unknown>(PORTFOLIO_SEED) ?? {};
  const blogs = readJsonSafe<unknown[]>(BLOGS_SEED) ?? [];
  const initial = { portfolio, blogs };
  writeJsonAtomic(CONTENT_FILE, initial);
  return initial;
}

function isEnvAuthConfigured(): boolean {
  return Boolean(
    process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0
  );
}

function readStoredAuth(): StoredAdminAuth | null {
  const stored = readJsonSafe<StoredAdminAuth>(AUTH_FILE);
  if (
    stored &&
    typeof stored.adminName === "string" &&
    typeof stored.passwordHash === "string" &&
    stored.passwordHash.includes(":")
  ) {
    return stored;
  }
  return null;
}

function isAuthConfigured(): boolean {
  return isEnvAuthConfigured() || readStoredAuth() !== null;
}

function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPasswordScrypt(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  try {
    const expectedBuf = Buffer.from(hexHash, "hex");
    const derivedBuf = crypto.scryptSync(password, salt, 64);
    if (expectedBuf.length !== derivedBuf.length) return false;
    return crypto.timingSafeEqual(expectedBuf, derivedBuf);
  } catch {
    return false;
  }
}

function timingSafeTextEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function signSessionToken(adminName: string): string {
  const now = Date.now();
  const payload = {
    sub: adminName,
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payloadB64)
    .digest("base64url");
  return `${payloadB64}.${sig}`;
}

function verifySessionToken(token: string): string | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;
  try {
    const expectedSig = crypto
      .createHmac("sha256", SESSION_SECRET)
      .update(payloadB64)
      .digest();
    const providedSig = Buffer.from(sigB64, "base64url");
    if (expectedSig.length !== providedSig.length) return null;
    if (!crypto.timingSafeEqual(expectedSig, providedSig)) return null;

    const payload = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as { sub?: unknown; exp?: unknown };
    if (
      typeof payload.sub !== "string" ||
      typeof payload.exp !== "number" ||
      payload.exp < Date.now()
    ) {
      return null;
    }
    return payload.sub;
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== "string") return null;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

function requireAdmin(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  const token = extractBearerToken(req);
  const adminUser = token ? verifySessionToken(token) : null;
  if (!adminUser) {
    res.status(401).json({ error: "Admin authentication required." });
    return;
  }
  req.adminUser = adminUser;
  next();
}

const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(ip);
  if (!entry || entry.resetAt <= now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 25) {
    return false;
  }
  entry.count += 1;
  return true;
}

function isSafeUrlValue(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith("#")) return true;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  if (/^mailto:[^\s]+$/i.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

const URL_KEYS = new Set([
  "avatar",
  "cover",
  "url",
  "live_url",
  "code_repo_url",
  "github",
  "linkedin",
  "twitter",
  "website",
  "href",
]);

function validateContentUrls(value: unknown, pathTrace = "root"): string | null {
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      const err = validateContentUrls(value[i], `${pathTrace}[${i}]`);
      if (err) return err;
    }
    return null;
  }
  if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (URL_KEYS.has(k) && typeof v === "string") {
        if (!isSafeUrlValue(v)) {
          return `Invalid or unsafe URL at ${pathTrace}.${k}`;
        }
      } else {
        const err = validateContentUrls(v, `${pathTrace}.${k}`);
        if (err) return err;
      }
    }
  }
  return null;
}

async function startServer(): Promise<void> {
  ensureStorageDirs();
  ensureInitialContent();

  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "25mb" }));

  // Auth status endpoint
  app.get("/api/auth/status", (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const adminUser = token ? verifySessionToken(token) : null;
    res.json({
      configured: isAuthConfigured(),
      authenticated: Boolean(adminUser),
      adminName: adminUser ?? undefined,
    });
  });

  // One-time first-run admin setup endpoint (locked once configured)
  app.post("/api/auth/setup", (req: Request, res: Response) => {
    const clientIp = req.ip || "unknown";
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: "Too many attempts. Try again later." });
      return;
    }

    if (isAuthConfigured()) {
      res
        .status(403)
        .json({ error: "Admin credentials are already configured." });
      return;
    }

    const body = req.body as { name?: unknown; password?: unknown } | undefined;
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!name || name.length > 100) {
      res.status(400).json({ error: "Please enter a valid admin name." });
      return;
    }
    if (password.length < 6 || password.length > 200) {
      res
        .status(400)
        .json({ error: "Password must be between 6 and 200 characters." });
      return;
    }

    const record: StoredAdminAuth = {
      adminName: name,
      passwordHash: hashPasswordScrypt(password),
      updatedAt: new Date().toISOString(),
    };

    try {
      fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), {
        encoding: "utf8",
        flag: "wx",
      });
    } catch {
      res
        .status(409)
        .json({ error: "Admin credentials were already claimed." });
      return;
    }

    const token = signSessionToken(name);
    res.json({ token, adminName: name });
  });

  // Standard admin login endpoint
  app.post("/api/auth/login", (req: Request, res: Response) => {
    const clientIp = req.ip || "unknown";
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: "Too many attempts. Try again later." });
      return;
    }

    if (!isAuthConfigured()) {
      res.status(400).json({ error: "First-time admin setup is required." });
      return;
    }

    const body = req.body as { name?: unknown; password?: unknown } | undefined;
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!name || !password) {
      res.status(400).json({ error: "Admin name and password are required." });
      return;
    }

    if (isEnvAuthConfigured()) {
      const envName = (process.env.ADMIN_NAME || "Kaung Sat Han").trim();
      const envPass = process.env.ADMIN_PASSWORD || "";
      const nameOk = timingSafeTextEqual(
        name.toLowerCase(),
        envName.toLowerCase()
      );
      const passOk = timingSafeTextEqual(password, envPass);
      if (!nameOk || !passOk) {
        res.status(401).json({ error: "Invalid admin name or password." });
        return;
      }
      const token = signSessionToken(envName);
      res.json({ token, adminName: envName });
      return;
    }

    const stored = readStoredAuth();
    if (!stored) {
      res.status(500).json({ error: "Auth store unavailable." });
      return;
    }

    const nameOk = timingSafeTextEqual(
      name.toLowerCase(),
      stored.adminName.trim().toLowerCase()
    );
    const passOk = verifyPasswordScrypt(password, stored.passwordHash);
    if (!nameOk || !passOk) {
      res.status(401).json({ error: "Invalid admin name or password." });
      return;
    }

    const token = signSessionToken(stored.adminName);
    res.json({ token, adminName: stored.adminName });
  });

  // Public content read
  app.get("/api/content", (_req: Request, res: Response) => {
    const content = ensureInitialContent();
    res.json(content);
  });

  // Protected content update
  app.put("/api/content", requireAdmin, (req: AuthRequest, res: Response) => {
    const body = req.body as
      | { portfolio?: unknown; blogs?: unknown }
      | undefined;
    if (
      !body ||
      !body.portfolio ||
      typeof body.portfolio !== "object" ||
      !Array.isArray(body.blogs)
    ) {
      res.status(400).json({ error: "Invalid content payload." });
      return;
    }

    const urlError = validateContentUrls(body);
    if (urlError) {
      res.status(400).json({ error: urlError });
      return;
    }

    const updated = {
      portfolio: body.portfolio,
      blogs: body.blogs,
    };
    writeJsonAtomic(CONTENT_FILE, updated);
    res.json({ ok: true, ...updated });
  });

  // Protected file / image upload
  app.post(
    "/api/upload",
    requireAdmin,
    (req: AuthRequest, res: Response) => {
      const body = req.body as
        | { filename?: unknown; dataBase64?: unknown }
        | undefined;
      const rawFilename =
        typeof body?.filename === "string" ? body.filename.trim() : "";
      const rawBase64 =
        typeof body?.dataBase64 === "string" ? body.dataBase64.trim() : "";

      if (!rawFilename || !rawBase64) {
        res.status(400).json({ error: "Filename and file data are required." });
        return;
      }

      const ext = path.extname(rawFilename).toLowerCase();
      if (!ALLOWED_FILE_EXTS.has(ext)) {
        res.status(400).json({
          error: `Unsupported file type (${ext || "unknown"}).`,
        });
        return;
      }

      const strippedBase64 = rawBase64.replace(
        /^data:[a-zA-Z0-9/+.-]+;base64,/,
        ""
      );
      const buffer = Buffer.from(strippedBase64, "base64");
      if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
        res.status(400).json({
          error: "File must be non-empty and under 15 MB.",
        });
        return;
      }

      const baseName = path
        .basename(rawFilename, ext)
        .replace(/[^a-zA-Z0-9_-]/g, "_")
        .slice(0, 60);
      const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${baseName || "file"}${ext}`;
      const targetPath = path.resolve(UPLOADS_DIR, safeName);
      if (!targetPath.startsWith(path.resolve(UPLOADS_DIR) + path.sep)) {
        res.status(400).json({ error: "Invalid file path." });
        return;
      }

      fs.writeFileSync(targetPath, buffer);
      res.json({
        url: `/uploads/${safeName}`,
        name: rawFilename,
        size: buffer.length,
        isImage: ALLOWED_IMAGE_EXTS.has(ext),
      });
    }
  );

  // Safe uploaded file serving
  app.get("/uploads/:filename", (req: Request, res: Response) => {
    const filename = req.params.filename;
    if (!filename || !/^[a-zA-Z0-9._-]+$/.test(filename)) {
      res.status(400).send("Invalid filename");
      return;
    }
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(path.resolve(UPLOADS_DIR) + path.sep)) {
      res.status(403).send("Forbidden");
      return;
    }
    if (!fs.existsSync(targetPath)) {
      res.status(404).send("Not found");
      return;
    }

    const ext = path.extname(filename).toLowerCase();
    const contentType = MIME_MAP[ext] || "application/octet-stream";
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Type", contentType);
    if (!ALLOWED_IMAGE_EXTS.has(ext) && ext !== ".pdf") {
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${filename}"`
      );
    }
    res.sendFile(targetPath);
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
