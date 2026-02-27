import * as http from "http";
import * as fs from "fs";
import * as path from "path";

const PORT = 3000;

const server = http.createServer((req, res) => {
  const reqUrl = req.url || "/";
  // serve from workspace public directory instead of compiled src/public
  const publicDir = path.join(__dirname, "..", "public");
  const filePath = path.join(publicDir, reqUrl === "/" ? "index.html" : reqUrl);

  fs.readFile(filePath, (err, data) => {
    if (err) {
      if (err.code === "ENOENT") {
        res.writeHead(404, { "Content-Type": "text/html" });
        res.end("<h1>404 - File Not Found</h1>");
      } else {
        res.writeHead(500, { "Content-Type": "text/plain" });
        res.end("Internal Server Error");
      }
      return;
    }

    let contentType = "text/html";
    const ext = path.extname(filePath);
    switch (ext) {
      case ".svg":
        contentType = "image/svg+xml";
        break;
      case ".jpg":
      case ".jpeg":
        contentType = "image/jpeg";
        break;
      case ".png":
        contentType = "image/png";
        break;
      case ".css":
        contentType = "text/css";
        break;
      case ".js":
        contentType = "application/javascript";
        break;
    }

    res.writeHead(200, { "Content-Type": contentType });
    res.end(data);
  });
});

server.listen(PORT, () => {
  const publicDir = path.join(__dirname, "..", "public");
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📂 Serving files from: ${publicDir}`);
  console.log(`\n📖 Open your browser and visit: http://localhost:${PORT}`);
});
