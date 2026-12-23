import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import crypto from "node:crypto";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 5001;
const DATA_FILE = path.join(__dirname, "../data/store.json");
const UPLOADS_DIR = path.join(__dirname, "../uploads");

// Ensure data and upload directories exist
if (!fs.existsSync(path.dirname(DATA_FILE))) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// In-memory store cache with auto-persistence
let store = {
  stats: [],
  elections: [],
  reports: [],
  news: [],
  incidents: [],
  media: [],
  uploads: [],
};

function loadStore() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const content = fs.readFileSync(DATA_FILE, "utf-8");
      store = JSON.parse(content);
      console.log(`[Store] Loaded persistent data successfully from ${DATA_FILE}`);
    }
  } catch (err) {
    console.error("[Store] Failed to load data file, using default state", err);
  }
}

function saveStore() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), "utf-8");
  } catch (err) {
    console.error("[Store] Error saving store:", err);
  }
}

loadStore();

// MIME type map for file serving
const MIME_TYPES = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".csv": "text/csv",
  ".zip": "application/zip",
};

// Helper: send JSON response with CORS headers
function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Requested-With",
  });
  res.end(JSON.stringify(data));
}

// Helper: send error response
function sendError(res, statusCode, message) {
  sendJson(res, statusCode, { success: false, error: message });
}

// Helper: parse raw JSON body
function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
      if (body.length > 50 * 1024 * 1024) {
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

// Helper: parse multipart or raw upload buffer
function handleUploadStream(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      const buffer = Buffer.concat(chunks);
      const contentType = req.headers["content-type"] || "";

      // Check if it's multipart form-data
      if (contentType.includes("multipart/form-data")) {
        const boundaryMatch = contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
        if (!boundaryMatch) {
          return reject(new Error("Malformed multipart header: missing boundary"));
        }
        const boundary = boundaryMatch[1] || boundaryMatch[2];
        const parsed = parseMultipartBuffer(buffer, boundary);
        resolve(parsed);
      } else {
        // Raw upload with custom filename header or fallback
        const originalName = req.headers["x-filename"] || `upload-${Date.now()}.bin`;
        const ext = path.extname(originalName) || ".bin";
        const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
        const filePath = path.join(UPLOADS_DIR, filename);

        fs.writeFileSync(filePath, buffer);
        resolve({
          filename,
          originalName,
          size: buffer.length,
          mimeType: contentType || "application/octet-stream",
          url: `/uploads/${filename}`,
          fields: {},
        });
      }
    });
    req.on("error", reject);
  });
}

// Lightweight multipart buffer parser
function parseMultipartBuffer(buffer, boundary) {
  const boundaryBuffer = Buffer.from(`--${boundary}`);
  let startIndex = 0;
  const parts = [];

  while (startIndex < buffer.length) {
    const index = buffer.indexOf(boundaryBuffer, startIndex);
    if (index === -1) break;

    const nextIndex = buffer.indexOf(boundaryBuffer, index + boundaryBuffer.length);
    if (nextIndex === -1) break;

    const partBuffer = buffer.slice(index + boundaryBuffer.length, nextIndex);
    parts.push(partBuffer);
    startIndex = nextIndex;
  }

  let uploadedFile = null;
  const fields = {};

  for (const part of parts) {
    const headerEndIndex = part.indexOf("\r\n\r\n");
    if (headerEndIndex === -1) continue;

    const headerText = part.slice(0, headerEndIndex).toString("utf-8");
    let content = part.slice(headerEndIndex + 4);
    // Strip trailing \r\n
    if (content.slice(-2).toString() === "\r\n") {
      content = content.slice(0, -2);
    }

    const dispositionMatch = headerText.match(/name="([^"]+)"/);
    const filenameMatch = headerText.match(/filename="([^"]+)"/);
    const contentTypeMatch = headerText.match(/Content-Type:\s*([^\r\n]+)/i);

    if (filenameMatch && filenameMatch[1]) {
      const originalName = path.basename(filenameMatch[1]);
      const ext = path.extname(originalName) || ".bin";
      const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
      const filePath = path.join(UPLOADS_DIR, filename);

      fs.writeFileSync(filePath, content);
      uploadedFile = {
        filename,
        originalName,
        size: content.length,
        mimeType: contentTypeMatch ? contentTypeMatch[1].trim() : "application/octet-stream",
        url: `/uploads/${filename}`,
      };
    } else if (dispositionMatch && dispositionMatch[1]) {
      fields[dispositionMatch[1]] = content.toString("utf-8");
    }
  }

  if (!uploadedFile) {
    throw new Error("No file found in multipart upload");
  }

  return { ...uploadedFile, fields };
}

// Create HTTP server
const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = parsedUrl.pathname;
  const method = req.method.toUpperCase();

  // CORS preflight handling
  if (method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Requested-With, X-Filename",
      "Access-Control-Max-Age": "86400",
    });
    return res.end();
  }

  // Static file serving for uploads (/uploads/:filename)
  if (pathname.startsWith("/uploads/")) {
    const filename = path.basename(pathname);
    const filePath = path.join(UPLOADS_DIR, filename);

    if (fs.existsSync(filePath)) {
      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || "application/octet-stream";
      res.writeHead(200, {
        "Content-Type": contentType,
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=31536000, immutable",
      });
      const stream = fs.createReadStream(filePath);
      return stream.pipe(res);
    } else {
      res.writeHead(404, { "Content-Type": "text/plain", "Access-Control-Allow-Origin": "*" });
      return res.end("File not found");
    }
  }

  try {
    // -------------------------------------------------------------
    // Health & System
    // -------------------------------------------------------------
    if (pathname === "/api/health" && method === "GET") {
      return sendJson(res, 200, {
        status: "ok",
        service: "Watching The Vote Backend API",
        version: "1.0.0",
        timestamp: new Date().toISOString(),
      });
    }

    // -------------------------------------------------------------
    // Stats Endpoint
    // -------------------------------------------------------------
    if (pathname === "/api/stats" && method === "GET") {
      return sendJson(res, 200, {
        stats: store.stats,
        counts: {
          elections: store.elections.length,
          reports: store.reports.length,
          news: store.news.length,
          incidents: store.incidents.length,
          media: store.media.length,
          uploads: (store.uploads || []).length,
        },
      });
    }

    if (pathname === "/api/stats" && method === "PUT") {
      const body = await parseJsonBody(req);
      if (Array.isArray(body.stats)) {
        store.stats = body.stats;
        saveStore();
        return sendJson(res, 200, { success: true, stats: store.stats });
      }
      return sendError(res, 400, "Expected an array of stats objects");
    }

    // -------------------------------------------------------------
    // Elections Endpoints
    // -------------------------------------------------------------
    if (pathname === "/api/elections" && method === "GET") {
      return sendJson(res, 200, store.elections);
    }

    if (pathname === "/api/elections" && method === "POST") {
      const item = await parseJsonBody(req);
      if (!item.name || !item.date) {
        return sendError(res, 400, "Election name and date are required");
      }
      const slug = item.slug || item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const newElection = {
        slug,
        name: item.name,
        date: item.date,
        status: item.status || "Upcoming",
        pu: item.pu || "TBD",
        observers: item.observers || "TBD",
        category: item.category || "General",
        description: item.description || "",
        createdAt: new Date().toISOString(),
      };
      // Prevent duplicate slug
      store.elections = store.elections.filter((e) => e.slug !== slug);
      store.elections.unshift(newElection);
      saveStore();
      return sendJson(res, 201, { success: true, election: newElection });
    }

    if (pathname.startsWith("/api/elections/") && method === "PUT") {
      const slug = pathname.replace("/api/elections/", "");
      const updates = await parseJsonBody(req);
      const index = store.elections.findIndex((e) => e.slug === slug);
      if (index === -1) return sendError(res, 404, "Election not found");

      store.elections[index] = { ...store.elections[index], ...updates, updatedAt: new Date().toISOString() };
      saveStore();
      return sendJson(res, 200, { success: true, election: store.elections[index] });
    }

    if (pathname.startsWith("/api/elections/") && method === "DELETE") {
      const slug = pathname.replace("/api/elections/", "");
      const beforeCount = store.elections.length;
      store.elections = store.elections.filter((e) => e.slug !== slug);
      if (store.elections.length === beforeCount) {
        return sendError(res, 404, "Election not found");
      }
      saveStore();
      return sendJson(res, 200, { success: true, message: `Election ${slug} deleted` });
    }

    // -------------------------------------------------------------
    // Reports Endpoints
    // -------------------------------------------------------------
    if (pathname === "/api/reports" && method === "GET") {
      return sendJson(res, 200, store.reports);
    }

    if (pathname === "/api/reports" && method === "POST") {
      const item = await parseJsonBody(req);
      if (!item.title || !item.election) {
        return sendError(res, 400, "Title and target election are required");
      }
      const newReport = {
        id: item.id || `rep-${Date.now()}`,
        title: item.title,
        election: item.election,
        type: item.type || "Final Report",
        pages: Number(item.pages) || 1,
        year: Number(item.year) || new Date().getFullYear(),
        date: item.date || new Date().toISOString().slice(0, 10),
        fileUrl: item.fileUrl || "",
        downloadUrl: item.downloadUrl || item.fileUrl || "#",
        summary: item.summary || "",
        createdAt: new Date().toISOString(),
      };
      store.reports.unshift(newReport);
      saveStore();
      return sendJson(res, 201, { success: true, report: newReport });
    }

    if (pathname.startsWith("/api/reports/") && method === "DELETE") {
      const id = pathname.replace("/api/reports/", "");
      const beforeCount = store.reports.length;
      store.reports = store.reports.filter((r) => r.id !== id);
      if (store.reports.length === beforeCount) {
        return sendError(res, 404, "Report not found");
      }
      saveStore();
      return sendJson(res, 200, { success: true, message: `Report ${id} deleted` });
    }

    // -------------------------------------------------------------
    // News / Press Releases Endpoints
    // -------------------------------------------------------------
    if (pathname === "/api/news" && method === "GET") {
      return sendJson(res, 200, store.news);
    }

    if (pathname === "/api/news" && method === "POST") {
      const item = await parseJsonBody(req);
      if (!item.title || !item.excerpt) {
        return sendError(res, 400, "Title and excerpt are required");
      }
      const slug = item.slug || item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const newArticle = {
        slug,
        title: item.title,
        date: item.date || new Date().toISOString().slice(0, 10),
        category: item.category || "Press Release",
        excerpt: item.excerpt,
        content: item.content || item.excerpt,
        author: item.author || "Watching The Vote Communications",
        imageUrl: item.imageUrl || "",
        createdAt: new Date().toISOString(),
      };
      store.news = store.news.filter((n) => n.slug !== slug);
      store.news.unshift(newArticle);
      saveStore();
      return sendJson(res, 201, { success: true, news: newArticle });
    }

    if (pathname.startsWith("/api/news/") && method === "DELETE") {
      const slug = pathname.replace("/api/news/", "");
      const before = store.news.length;
      store.news = store.news.filter((n) => n.slug !== slug);
      if (store.news.length === before) {
        return sendError(res, 404, "Article not found");
      }
      saveStore();
      return sendJson(res, 200, { success: true, message: `Article ${slug} deleted` });
    }

    // -------------------------------------------------------------
    // Election-Day Incidents Endpoints
    // -------------------------------------------------------------
    if (pathname === "/api/incidents" && method === "GET") {
      return sendJson(res, 200, store.incidents);
    }

    if (pathname === "/api/incidents" && method === "POST") {
      const item = await parseJsonBody(req);
      if (!item.title || !item.state) {
        return sendError(res, 400, "Title and state are required");
      }
      const newIncident = {
        id: item.id || `inc-${Date.now()}`,
        title: item.title,
        type: item.type || "Logistics",
        state: item.state,
        lga: item.lga || "Statewide",
        pu: item.pu || "Multiple PUs",
        severity: item.severity || "Medium",
        status: item.status || "Investigating",
        timestamp: item.timestamp || new Date().toISOString(),
        notes: item.notes || "",
      };
      store.incidents.unshift(newIncident);
      saveStore();
      return sendJson(res, 201, { success: true, incident: newIncident });
    }

    if (pathname.startsWith("/api/incidents/") && method === "DELETE") {
      const id = pathname.replace("/api/incidents/", "");
      store.incidents = store.incidents.filter((inc) => inc.id !== id);
      saveStore();
      return sendJson(res, 200, { success: true, message: `Incident ${id} deleted` });
    }

    // -------------------------------------------------------------
    // Media Assets Endpoints
    // -------------------------------------------------------------
    if (pathname === "/api/media" && method === "GET") {
      return sendJson(res, 200, store.media);
    }

    if (pathname === "/api/media" && method === "POST") {
      const item = await parseJsonBody(req);
      if (!item.title || !item.url) {
        return sendError(res, 400, "Title and URL are required");
      }
      const newMedia = {
        id: item.id || `med-${Date.now()}`,
        title: item.title,
        category: item.category || "Situation Room",
        url: item.url,
        caption: item.caption || "",
        date: item.date || new Date().toISOString().slice(0, 10),
      };
      store.media.unshift(newMedia);
      saveStore();
      return sendJson(res, 201, { success: true, media: newMedia });
    }

    if (pathname.startsWith("/api/media/") && method === "DELETE") {
      const id = pathname.replace("/api/media/", "");
      store.media = store.media.filter((m) => m.id !== id);
      saveStore();
      return sendJson(res, 200, { success: true, message: `Media ${id} deleted` });
    }

    // -------------------------------------------------------------
    // File Upload Endpoint (/api/upload)
    // -------------------------------------------------------------
    if (pathname === "/api/upload" && method === "POST") {
      try {
        const uploadResult = await handleUploadStream(req);
        const record = {
          id: `upl-${Date.now()}`,
          filename: uploadResult.filename,
          originalName: uploadResult.originalName,
          size: uploadResult.size,
          mimeType: uploadResult.mimeType,
          url: uploadResult.url,
          uploadedAt: new Date().toISOString(),
          metadata: uploadResult.fields || {},
        };
        if (!store.uploads) store.uploads = [];
        store.uploads.unshift(record);
        saveStore();

        return sendJson(res, 201, {
          success: true,
          message: "File uploaded successfully",
          file: record,
        });
      } catch (uploadError) {
        console.error("[Upload Error]", uploadError);
        return sendError(res, 400, uploadError.message || "Failed to process file upload");
      }
    }

    if (pathname === "/api/uploads" && method === "GET") {
      return sendJson(res, 200, store.uploads || []);
    }

    // -------------------------------------------------------------
    // Reset Data Endpoint
    // -------------------------------------------------------------
    if (pathname === "/api/reset" && method === "POST") {
      loadStore();
      return sendJson(res, 200, { success: true, message: "Store reloaded from base configuration" });
    }

    // Fallback 404 for unknown API routes
    return sendError(res, 404, `Route ${method} ${pathname} not found`);
  } catch (serverErr) {
    console.error("[Server Error]", serverErr);
    return sendError(res, 500, serverErr.message || "Internal server error");
  }
});

server.listen(PORT, () => {
  console.log(`
  ==============================================================
    Watching The Vote - Dynamic Election API Server
  ==============================================================
    * Server running at: http://localhost:${PORT}
    * Health check:     http://localhost:${PORT}/api/health
    * Elections API:    http://localhost:${PORT}/api/elections
    * Reports API:      http://localhost:${PORT}/api/reports
    * News API:         http://localhost:${PORT}/api/news
    * Incidents API:    http://localhost:${PORT}/api/incidents
    * Uploads endpoint: http://localhost:${PORT}/api/upload
    * Static files:     http://localhost:${PORT}/uploads/
  ==============================================================
  `);
});
