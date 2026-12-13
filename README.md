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

Select the hand icon, then **Synapse** or **Fabric of Space-Time**. Each journey has eight chapters. The guide's last button and skip button request the front camera. Choose “Kamerasız devam et” to enter without it. HTTPS or localhost is required for camera access. Exit, hiding the document and opening the chapter menu stop the camera. The 3D analysis scene can keep using the existing camera stream.

| Action | Camera | Mouse, keyboard or touch |
|---|---|---|
| Orbit | Extend the index finger and move it | Drag, starting horizontally on touch |
| Zoom | Pinch thumb and index, then move up or down | Pinch, +/−, Shift + wheel |
| Next / previous | Swipe an open palm left / right in the mirrored view | Wheel, vertical swipe, chapter dots, left / right keys |
| Activate a button or pick a star | Aim with the fingertip and blink both eyes twice in quick succession | Click or tap |
| Reset the view | Aim at the reticle and double blink | Center control or 0 |
| Exit | Aim at the door and double blink | Bottom door or Escape |

### Data flight

From Synapse chapter 8, select the analysis button or swipe left. Every star corresponds to one data row. Its coordinates represent the first three standardized numeric measurements. For missing dimensions the map uses row order for Y and anomaly score for Z. Red stars indicate anomalies. Select a star to fly to it and inspect its original measurements. Open CSV ve rapor to upload a local CSV, choose the sample size or sensitivity, or see the detailed analysis.

Use the index finger to aim, a closed fist to orbit, two extended fingers to pan and a pinch to zoom. Swiping left visits the next anomaly. Swiping right returns to the story. The axis buttons move in world coordinates. W/A/S/D and Q/E move relative to the camera. Shift + drag pans, and the wheel moves forward/backward.

### Fabric of Space-Time

This is an artistic, non-scale WebGL 2 simulation. The camera moves through the Big Bang, cosmic web, Milky Way, a bipolar nebula, Solar System, Sun, supernova and black hole. On each stop, sweep two extended fingers to scatter particles. Touch the thumb and middle finger together and flick the middle finger toward the palm to simulate a snap. The detector uses movement only. The equivalent controls are Dağıt, Shift + drag, Patlat or B.

The [Solar System Scope textures](https://www.solarsystemscope.com/textures/) in public/sky (Sun, eight planets and Milky Way backdrop) are credited to Solar System Scope under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The source JPEGs were renamed. The renderer maps, animates, lights and color grades them. The galaxy preview is a still from the custom particle renderer.

### Processing and privacy

The [MediaPipe Hand Landmarker model](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task) and [Face Landmarker model](https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task) are served from public/assets. The predev and prebuild scripts copy the matching MediaPipe runtime from npm to public/vision. A worker processes one frame at a time. Camera images stay on the device and are never displayed. No microphone is requested. Lighting, hand occlusion and device performance can affect gesture detection.

The Synapse renderer uses WebGL when available, with a video fallback. Fabric of Space-Time requires WebGL 2. Its particle worker prepares upcoming scenes while the user explores. The renderer adapts resolution to frame times. The soundtrack and echoes use Web Audio.

Run the gesture tests with Node 22.13 or newer.

```sh
node --experimental-strip-types tests/gestures.mjs
```
