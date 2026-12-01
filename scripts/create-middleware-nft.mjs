// Workaround : Vercel CLI attend middleware.js.nft.json (format webpack)
// mais Next.js 16 Turbopack génère les chunks dans server/edge/chunks/.
// Ce script crée le fichier manquant à partir du middleware-manifest.json.
import { readFileSync, writeFileSync, existsSync } from "fs";
import { join } from "path";

const nftPath = join(".next", "server", "middleware.js.nft.json");
const manifestPath = join(".next", "server", "middleware-manifest.json");

if (existsSync(nftPath)) {
  console.log("middleware.js.nft.json already exists, skipping.");
  process.exit(0);
}

let files = [];
if (existsSync(manifestPath)) {
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const middlewareEntry = manifest?.middleware?.["/"];
  if (middlewareEntry?.files) {
    files = middlewareEntry.files;
  }
}

const nft = { version: 1, files };
writeFileSync(nftPath, JSON.stringify(nft));
console.log(`Created middleware.js.nft.json with ${files.length} file(s).`);
