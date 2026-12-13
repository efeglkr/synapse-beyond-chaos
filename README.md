# SYNAPSE on GitHub Pages

This project is configured to deploy from the GitHub repository named **synapse-beyond-chaos**.

## Publish

1. Download the four `synapse-github-part-XX` files linked in the chat and place them in one folder.
2. In that folder open Command Prompt and join the files:
   ```cmd
   copy /b synapse-github-part-00+synapse-github-part-01+synapse-github-part-02+synapse-github-part-03 synapse-github.zip
   ```
3. Extract `synapse-github.zip`. Open the extracted `synapse-github` folder. It contains `.github`, `src`, `public`, and `package.json`.
4. On GitHub, create a **public** repository named `synapse-beyond-chaos`. Do not initialize it with a README or license.
5. In the empty repository choose **Add file → Upload files**. Drag the contents of the extracted `synapse-github` folder into the upload area. Include the hidden `.github` folder. Commit to `main`.
6. Open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
7. Open the repository’s **Actions** tab. Wait for “Deploy SYNAPSE to GitHub Pages” to finish successfully. The site URL will be `https://YOUR-USERNAME.github.io/synapse-beyond-chaos/`.

The first deployment can take a few minutes. Each later commit to `main` publishes an update automatically.

## Local run

Install Node.js 22 or newer, open this folder in a terminal, and run:

```sh
npm ci
npm run dev
```

To build locally, use `npm run build`.

The app uses a local synthetic sensor dataset by default. Users can upload numeric CSV data in the analysis panel. Camera and hand tracking are not included in this version.


## GitHub Pages

Bu sürüm sekiz sinematik bölüm, imleç konumuna göre hareket eden göz, Interstellar ses parçası ve Efe Gülakar ile Erdem Ceylan kredilerini içerir. GitHub deposu `synapse-beyond-chaos` adına göre ayarlanmıştır. GitHub Actions her `main` gönderiminde `dist` çıktısını Pages'e yayımlar. İlk kurulumda depo Settings → Pages → Source ayarını GitHub Actions yapın.

## 3D controls

The hand icon opens a three-step guide. The final button and the skip button request a front-facing camera. Choose "Kamerasız devam et" to enter without requesting one. HTTPS or localhost is required for camera access. The camera is stopped on exit, when the document is hidden, or when another panel opens. Use the hand button to turn it on again.

| Action | Hand | Mouse or touch |
| --- | --- | --- |
| Orbit | Move the extended index finger | Drag, starting horizontally on touch |
| Zoom | Pinch and move up or down | Pinch, use +/−, or Shift + wheel |
| Next / previous | Swipe an open palm up / down | Wheel, swipe vertically, choose a chapter, or use the left / right arrow keys |
| Play a note | Pinch | Tap or click the scene |
| Reset the view | | Center control or 0 |
| Leave 3D | | Bottom door or Escape |

The existing WebGL renderer draws each view at the display's refresh rate when the hardware can keep up. Devices without hardware WebGL use the existing scene videos with perspective, depth particles and zoom. The 3D soundtrack and echoes are synthesized with Web Audio.

### Local hand tracking

The [MediaPipe Hand Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker) [model](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task) is stored in public/assets. The predev and prebuild scripts copy the matching MediaPipe runtime from npm to public/vision. A dedicated worker processes one frame at a time. The camera video never enters the page layout. Frames and hand coordinates stay on the device.

Run the gesture checks with Node 22.13 or newer.

```sh
node --experimental-strip-types tests/gestures.mjs
```
