// Owner-only setup: writes a private key outside the web bundle. Never commit it.
import { generateKeyPairSync } from 'node:crypto';
import { writeFileSync } from 'node:fs';
const file = process.argv[2];
if (!file) throw new Error('Usage: node scripts/create-license-keys.mjs /secure/path/owner.private.jwk');
const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
writeFileSync(file, JSON.stringify(privateKey.export({ format: 'jwk' })), { mode: 0o600, flag: 'wx' });
console.log('NEXT_PUBLIC_LICENSE_PUBLIC_KEY=' + JSON.stringify(publicKey.export({ format: 'jwk' })));
