import fs from "node:fs/promises";
import crypto from "node:crypto";
import path from "node:path";
import { JSDOM } from "jsdom";

function getAllScriptSriHashes(dom) {
    const document = dom.window.document;
    const scripts = Array.from(document.querySelectorAll('script[integrity]'))
        .map(script => {
            const integrity = script.getAttribute('integrity');
            const match = integrity.match(/sha256-([a-zA-Z0-9+/=]+)/);
            return match ? match[1] : null;
        })
        .filter(hash => hash !== null);
    return scripts;
}

async function exportSriHashes(hashes, outputFileName = "script-sri-hashes.json") {
    const outputPath = path.join(import.meta.dirname, "out", outputFileName);
    const jsonContent = JSON.stringify(hashes, null, 2);
    await fs.writeFile(outputPath, jsonContent, "utf-8");
    console.log(`Wrote SRI hashes to ${outputPath}`);
}

async function rewriteIndex(dom) {
    const indexPath = path.join(import.meta.dirname, "out", "index.html");
    const newIndexContent = dom.serialize();
    await fs.writeFile(indexPath, newIndexContent, "utf-8");
    console.log(`Rewrote index.html at ${indexPath}`);
}

async function computeSha256Hash(file) {
    const hash = crypto.createHash("sha256");
    const filePath = path.join(import.meta.dirname, "out", file);
    const data = await fs.readFile(filePath);
    hash.update(data);
    return hash.digest("base64");
}

async function replaceInlineScriptsWithBundle(dom, bundleLocation = "inline-scripts.js") {
    const document = dom.window.document;
    const scripts = Array.from(document.querySelectorAll('script'));
    scripts.forEach(script => {
        if (!script.src) {
            script.remove();
        }
    });
    const bundleHash = await computeSha256Hash(bundleLocation);
    const integrityValue = `sha256-${bundleHash}`;
    const newScript = document.createElement('script');
    newScript.src = bundleLocation;
    newScript.setAttribute('integrity', integrityValue);
    document.body.appendChild(newScript);
    return dom;
}

async function writeScriptBundle(inlineScriptContents, outputFileName = "inline-scripts.js") {
    const outputPath = path.join(import.meta.dirname, "out", outputFileName);
    await fs.writeFile(outputPath, inlineScriptContents, "utf-8");
    console.log(`Wrote inline scripts to ${outputPath}`);
}

function globInlineScripts(dom) {
    const document = dom.window.document;
    const scripts = Array.from(document.querySelectorAll('script'));
    const inlineScripts = scripts.filter(script => !script.src).reduce((acc, contents) => {
        acc += contents.textContent;
        acc += "\n";
        return acc;
    }, "");
    return inlineScripts;
}

async function loadIndex() {
    const indexPath = path.join(import.meta.dirname, "out", "index.html");
    const indexContent = await fs.readFile(indexPath, "utf-8");
    return new JSDOM(indexContent);
}

async function main() {
    const dom = await loadIndex();
    const inlineScripts = globInlineScripts(dom);
    await writeScriptBundle(inlineScripts, "inline-scripts.js");
    const domWithoutInlineScripts = await replaceInlineScriptsWithBundle(dom);
    const sriHashes = getAllScriptSriHashes(domWithoutInlineScripts);
    await exportSriHashes(sriHashes, "script-sri-hashes.json");
    await rewriteIndex(domWithoutInlineScripts);
}

await main();