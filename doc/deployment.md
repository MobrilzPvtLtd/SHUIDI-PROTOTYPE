# SHUIDI v6.3.0 - Build and Deployment

Use Node.js 22 (validated locally) and npm. Install with `npm install`, then run `npm run test`, `npm run lint`, and `npm run build`. Start local development using `npm run dev`; serve a production build with `npm start`.

[vercel.json](../vercel.json) specifies Next.js, `npm install`, and `npm run build`. [next.config.ts](../next.config.ts) retains the standard Next.js build. Dependencies, build output, environment files, owner private keys, and browser test artifacts are ignored. This update prepares the repository; it does not deploy it.

## Owner signing setup

```sh
node scripts/create-license-keys.mjs /secure/path/owner.private.jwk
```

This creates a private JWK with owner-only permissions and prints the public JWK as `NEXT_PUBLIC_LICENSE_PUBLIC_KEY`. Configure that public value before building. Never put the private key in a `NEXT_PUBLIC_` variable, source control, or the technician bundle. Supply it to the owner utility only on the owner-controlled machine. Production distribution must isolate that utility from the field app.

Development enables presentation simulations automatically. A deliberately hosted demo can set `NEXT_PUBLIC_SHUIDI_DEMO=true` before building. With that variable unset in production, quick unlock and license-state simulation are disabled. Demo keys are temporary and scoped to a browser session. Production requires the configured public key and its matching private signing key.

The web prototype does not produce an Android APK or native XLSX files. Android packaging, native device identity, and offline storage are a separate delivery stage.
