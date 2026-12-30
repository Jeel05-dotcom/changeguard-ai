const http = require("http"), fs = require("fs"), path = require("path");
const { DatabaseSync } = require("node:sqlite");
const { verify, original, modified } = require("./engine");

const db = new DatabaseSync(path.join(__dirname, "changeguard.db"));
db.exec(`CREATE TABLE IF NOT EXISTS runs (id INTEGER PRIMARY KEY, price REAL, discount REAL,
  verdict TEXT, result TEXT, created TEXT DEFAULT CURRENT_TIMESTAMP)`);

const send = (res, code, data, type = "application/json") => {
  res.writeHead(code, { "Content-Type": type });
  res.end(type === "application/json" ? JSON.stringify(data) : data);
};

http.createServer((req, res) => {
  const url = req.url.split("?")[0];
  if (req.method === "GET" && url === "/") return send(res, 200, fs.readFileSync(path.join(__dirname, "public/index.html")), "text/html; charset=utf-8");
  if (url === "/api/code") return send(res, 200, { original: String(original), modified: String(modified) });
  if (url === "/api/runs" && req.method === "GET") return send(res, 200, {
    runs: db.prepare("SELECT id, price, discount, verdict, created FROM runs ORDER BY id DESC LIMIT 8").all(),
    stats: db.prepare("SELECT verdict, COUNT(*) AS n FROM runs GROUP BY verdict").all()
  });
  if (url === "/api/runs" && req.method === "DELETE") { db.exec("DELETE FROM runs"); return send(res, 200, { ok: true }); }
  if (url === "/api/verify" && req.method === "POST") {
    let body = "";
    req.on("data", c => { body += c; if (body.length > 1000) req.destroy(); });
    req.on("end", () => {
      try {
        const { price, discount } = JSON.parse(body);
        if (!Number.isFinite(price) || !Number.isFinite(discount) || price < 0 || price > 1e9)
          return send(res, 400, { error: "Enter a valid price and discount" });
        const r = verify(price, discount);
        db.prepare("INSERT INTO runs (price, discount, verdict, result) VALUES (?, ?, ?, ?)")
          .run(price, discount, r.verdict, JSON.stringify(r));
        send(res, 200, r);
      } catch { send(res, 400, { error: "Bad request" }); }
    });
    return;
  }
  send(res, 404, { error: "Not found" });
}).listen(process.env.PORT || 3000, () => console.log("CHANGEGUARD AI: http://localhost:" + (process.env.PORT || 3000)));
