# Deployment and Build Configuration

## Prototype Web Deployment (Vercel)
The interactive prototype is designed for automated deployment on Vercel.

### Vercel Configuration File (vercel.json)


### Build Requirements
1. Node.js version 18.x or 20.x
2. npm run build must complete with exit code 0 and zero TypeScript/lint errors
3. Standalone Next.js output configured in next.config.mjs

## Production Mobile Application Build
* Toolchain: Flutter SDK 3.24+ / Android SDK 34
* Build Command: flutter build apk --release --split-per-abi
* Output: Signed release APK ready for sideloading on rugged field tablets or distribution via private Google Play internal track
