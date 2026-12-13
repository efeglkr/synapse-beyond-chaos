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
