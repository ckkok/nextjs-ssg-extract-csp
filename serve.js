import express from "express";
import path from "node:path";
import fs from "node:fs/promises";

const app = express();
const PORT = process.env.PORT || 3000;

async function getAllScriptSriHashes() {
  const hashManifestPath = path.join(import.meta.dirname, "out", "script-sri-hashes.json");
  return JSON.parse(await fs.readFile(hashManifestPath, "utf-8"));
}

async function constructCspHeader() {
  const sriHashes = await getAllScriptSriHashes();
  const scriptSrcValues = sriHashes.map(hash => `'sha256-${hash}'`).join(' ');
  return `
    default-src 'self';
    script-src 'strict-dynamic' ${scriptSrcValues};
    style-src 'self' 'strict-dynamic';
    img-src 'self' blob: data:;
    font-src 'self';
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    frame-ancestors 'none';
    upgrade-insecure-requests;
  `.replace(/\s{2,}/g, ' ').trim();
}

const cspHeader = await constructCspHeader();

app.use((req, res, next) => {
    res.setHeader("Content-Security-Policy", cspHeader);
    next();
});

app.use(express.static(path.join(import.meta.dirname, "out")));

app.listen(PORT, () => console.log(`Server is running on http://localhost:${PORT}`));