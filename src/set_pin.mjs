// Makes the operator key for live mode: an ECDSA P-256 key pair whose private half is sealed with the PIN
// (PBKDF2 → AES-GCM). The page holds only the public key and the sealed private key; the PIN itself is never stored.
// Usage, from src/:  node set_pin.mjs 123456   → writes live_key.json, then run  python3 build.py
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const pin = process.argv[2] || '';
if (!/^\d{4,8}$/.test(pin)) {
  console.error('Usage: node set_pin.mjs <PIN of 4 to 8 digits>');
  process.exit(1);
}
const { subtle } = globalThis.crypto;
const ITER = 300000;
const b64 = b => Buffer.from(b).toString('base64');
const rnd = n => globalThis.crypto.getRandomValues(new Uint8Array(n));

// keep the relay topic across PIN changes, so open pages stay on the same channel
const old = existsSync('live_key.json') ? JSON.parse(readFileSync('live_key.json', 'utf8')) : {};
const topic = old.topic || 'protokol-krisis-spbu/' + Buffer.from(rnd(9)).toString('hex');

const kp = await subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
const pkcs8 = await subtle.exportKey('pkcs8', kp.privateKey);
const pub = await subtle.exportKey('raw', kp.publicKey);
const salt = rnd(16), iv = rnd(12);
const base = await subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveKey']);
const aes = await subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base,
  { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const ct = await subtle.encrypt({ name: 'AES-GCM', iv }, aes, pkcs8);

writeFileSync('live_key.json', JSON.stringify({ topic, it: ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct), pub: b64(pub) }, null, 1) + '\n');
console.log('live_key.json written (topic ' + topic + '). Now run: python3 build.py');
