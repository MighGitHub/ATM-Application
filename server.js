<<<<<<< HEAD
// Start with: F5 in VS Code, or `npm start` on the Terminal(CMD).
=======
// Start with: F5 in VS Code, or `npm start`.
>>>>>>> 71f3593e585d7c8f53eff7b06554bc94e5837d62
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { ApiError, openDatabase, createAtm } = require("./atm");

const PUBLIC = path.join(__dirname, "public");
const FILES = {
<<<<<<< HEAD
    "/": ["login.html", "text/html"],
    "/login": ["login.html", "text/html"],
    "/register": ["register.html", "text/html"],
    "/account": ["account.html", "text/html"],
    "/style.css": ["style.css", "text/css"],
    "/app.js": ["app.js", "text/javascript"],
};

function send(res, status, body, type = "application/json") {
    res.writeHead(status, { "Content-Type": type + "; charset=utf-8", "Cache-Control": "no-store" });
    res.end(type === "application/json" ? JSON.stringify(body) : body);
}

function sendError(res, status, code, message) {
    send(res, status, { error: { code, message } });
=======
  "/": ["login.html", "text/html"],
  "/login": ["login.html", "text/html"],
  "/register": ["register.html", "text/html"],
  "/account": ["account.html", "text/html"],
  "/style.css": ["style.css", "text/css"],
  "/app.js": ["app.js", "text/javascript"]
};

function send(res, status, body, type = "application/json") {
  res.writeHead(status, { "Content-Type": type + "; charset=utf-8", "Cache-Control": "no-store" });
  res.end(type === "application/json" ? JSON.stringify(body) : body);
}

function sendError(res, status, code, message) {
  send(res, status, { error: { code, message } });
>>>>>>> 71f3593e585d7c8f53eff7b06554bc94e5837d62
}

const BAD_JSON = Symbol("bad json");

function readJson(req) {
<<<<<<< HEAD
    return new Promise((resolve, reject) => {
        let raw = "";
        req.on("data", (chunk) => {
            raw += chunk;
            if (raw.length > 10_000) {
                reject(new ApiError(400, "VALIDATION_ERROR", "Request body is too large."));
                req.destroy();
            }
        });
        req.on("end", () => {
            if (!raw.trim()) return resolve({});
            // Bad JSON resolves to a non-object, which fails validation. For account routes that
            // happens after account -> locked -> PIN, as the brief requires.
            try {
                resolve(JSON.parse(raw));
            } catch {
                resolve(BAD_JSON);
            }
        });
        req.on("error", reject);
    });
}

function createServer(atm) {
    return http.createServer(async (req, res) => {
        try {
            const url = new URL(req.url, "http://localhost");
            const { method } = req;
            const pin = req.headers["x-pin"];

            if (method === "GET" && FILES[url.pathname]) {
                const [file, type] = FILES[url.pathname];
                return send(res, 200, fs.readFileSync(path.join(PUBLIC, file), "utf8"), type);
            }
            if (method === "GET" && url.pathname === "/health") {
                return send(res, 200, { status: "ok" });
            }
            if (method === "POST" && url.pathname === "/customers") {
                return send(res, 201, atm.register(await readJson(req)));
            }

            const match = url.pathname.match(/^\/accounts\/([^/]+)\/(balance|deposit|withdraw)$/);
            if (match) {
                const [, accountNumber, action] = match;
                if (action === "balance" && method === "GET") {
                    return send(res, 200, atm.balance(accountNumber, pin));
                }
                if ((action === "deposit" || action === "withdraw") && method === "POST") {
                    return send(res, 200, atm[action](accountNumber, pin, await readJson(req)));
                }
            }

            sendError(res, 404, "NOT_FOUND", "Route not found.");
        } catch (err) {
            if (err instanceof ApiError) return sendError(res, err.status, err.code, err.message);
            console.error(err);
            sendError(res, 500, "INTERNAL_SERVER_ERROR", "An unexpected error occurred.");
        }
    });
=======
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", chunk => {
      raw += chunk;
      if (raw.length > 10_000) {
        reject(new ApiError(400, "VALIDATION_ERROR", "Request body is too large."));
        req.destroy();
      }
    });
    req.on("end", () => {
      if (!raw.trim()) return resolve({});
      // Bad JSON resolves to a non-object, which fails validation. For account routes that
      // happens after account -> locked -> PIN, as the brief requires.
      try { resolve(JSON.parse(raw)); }
      catch { resolve(BAD_JSON); }
    });
    req.on("error", reject);
  });
}

function createServer(atm) {
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://localhost");
      const { method } = req;
      const pin = req.headers["x-pin"];

      if (method === "GET" && FILES[url.pathname]) {
        const [file, type] = FILES[url.pathname];
        return send(res, 200, fs.readFileSync(path.join(PUBLIC, file), "utf8"), type);
      }
      if (method === "GET" && url.pathname === "/health") {
        return send(res, 200, { status: "ok" });
      }
      if (method === "POST" && url.pathname === "/customers") {
        return send(res, 201, atm.register(await readJson(req)));
      }

      const match = url.pathname.match(/^\/accounts\/([^/]+)\/(balance|deposit|withdraw)$/);
      if (match) {
        const [, accountNumber, action] = match;
        if (action === "balance" && method === "GET") {
          return send(res, 200, atm.balance(accountNumber, pin));
        }
        if ((action === "deposit" || action === "withdraw") && method === "POST") {
          return send(res, 200, atm[action](accountNumber, pin, await readJson(req)));
        }
      }

      sendError(res, 404, "NOT_FOUND", "Route not found.");
    } catch (err) {
      if (err instanceof ApiError) return sendError(res, err.status, err.code, err.message);
      console.error(err);
      sendError(res, 500, "INTERNAL_SERVER_ERROR", "An unexpected error occurred.");
    }
  });
>>>>>>> 71f3593e585d7c8f53eff7b06554bc94e5837d62
}

module.exports = { createServer };

if (require.main === module) {
<<<<<<< HEAD
    const dataDir = path.join(__dirname, "data");
    fs.mkdirSync(dataDir, { recursive: true });
    const atm = createAtm(openDatabase(path.join(dataDir, "atm.db")));
    const port = Number(process.env.PORT) || 3000;

    const server = createServer(atm);
    server.on("error", (err) => {
        console.error(
            err.code === "EADDRINUSE"
                ? `Port ${port} is already in use. Stop the other run, or set PORT to something else.`
                : err
        );
        process.exit(1);
    });
    server.listen(port, () => console.log(`ATM running at http://localhost:${port}`));
=======
  const dataDir = path.join(__dirname, "data");
  fs.mkdirSync(dataDir, { recursive: true });
  const atm = createAtm(openDatabase(path.join(dataDir, "atm.db")));
  const port = Number(process.env.PORT) || 3000;

  const server = createServer(atm);
  server.on("error", err => {
    console.error(err.code === "EADDRINUSE"
      ? `Port ${port} is already in use. Stop the other run, or set PORT to something else.`
      : err);
    process.exit(1);
  });
  server.listen(port, () => console.log(`ATM running at http://localhost:${port}`));
>>>>>>> 71f3593e585d7c8f53eff7b06554bc94e5837d62
}
