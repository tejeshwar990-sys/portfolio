import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Encrypts static HTML inside `<div id="app-vault">...</div>` with AES-256-GCM
 * during production build so View Source / static HTML files contain zero
 * plaintext portfolio copy, emails, or asset paths.
 */
function contentVaultIntegration() {
  return {
    name: 'content-vault-aes-gcm',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const outDir = fileURLToPath(dir);
        const indexPath = path.join(outDir, 'index.html');
        const html = await fs.readFile(indexPath, 'utf8');

        const startMarker = '<span data-vault-boundary="start"></span>';
        const endMarker = '<span data-vault-boundary="end"></span>';
        const startIdx = html.indexOf(startMarker);
        const endIdx = html.indexOf(endMarker);

        if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
          throw new Error('Content vault markers not found in built HTML.');
        }

        let innerPlaintext = html.slice(startIdx + startMarker.length, endIdx);

        // Preserve component module scripts outside ciphertext so browsers execute them
        // (HTML5 ignores <script> tags inserted via Element.innerHTML); they wait on vault:ready.
        const extractedScripts = [];
        innerPlaintext = innerPlaintext.replace(
          /<script\b[^>]*type="module"[^>]*>[\s\S]*?<\/script>/g,
          (match) => {
            extractedScripts.push(match);
            return '';
          }
        );

        const key = crypto.randomBytes(32);
        const iv = crypto.randomBytes(12);
        const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
        const encrypted = Buffer.concat([cipher.update(innerPlaintext, 'utf8'), cipher.final()]);
        const authTag = cipher.getAuthTag();
        const combinedCiphertext = Buffer.concat([encrypted, authTag]);

        // Split key into two XOR shares so raw static output contains no bare key literal
        const mask = crypto.randomBytes(32);
        const maskedKey = Buffer.alloc(32);
        for (let i = 0; i < 32; i++) {
          maskedKey[i] = key[i] ^ mask[i];
        }

        const payloadJson = JSON.stringify({
          v: 1,
          alg: 'AES-256-GCM',
          iv: iv.toString('base64'),
          s1: mask.toString('base64'),
          s2: maskedKey.toString('base64'),
          ct: combinedCiphertext.toString('base64'),
        });

        const vaultReplacement =
          `<noscript><div style="padding:2rem;color:#F0F2F5;font-family:sans-serif;text-align:center">JavaScript is required to decrypt and view this portfolio.</div></noscript>` +
          `<script id="vault-payload" type="application/json">${payloadJson}</script>` +
          extractedScripts.join('');

        const securedHtml =
          html.slice(0, startIdx) + vaultReplacement + html.slice(endIdx + endMarker.length);

        await fs.writeFile(indexPath, securedHtml, 'utf8');
      },
    },
  };
}

export default defineConfig({
  integrations: [tailwind(), contentVaultIntegration()],
  site: 'https://tejeshwar990-sys.github.io',
  base: '/',
});
