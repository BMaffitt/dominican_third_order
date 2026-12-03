# Third Order of St. Dominic

A free web app (works offline, installs on Android and iPhone) with:

- **Home**: today's date in English and Latin, and the day's feast from the 1962 Dominican calendar (2026–2040), with class, liturgical colour and commemorations. A month view is under "Calendar".
- **The Little Office of the Blessed Virgin Mary** (Dominican), with Latin and English side by side and every prayer written out in full.
- **The Rule of the Third Order of St. Dominic** (1923).
- **Morning and Evening Prayers** and the **Spiritual Exercise of the Day**, from *St. Dominic’s Tertiaries’ Guide* (1909).
- **The Seven Penitential Psalms and the Litany of the Saints**, Latin and English.
- **Dominican Devotions**: O Lumen, O Spem Miram, the Litany of St. Dominic, and prayers to St. Catherine, St. Rose and St. Thomas.
- **Observances of the Tertiaries**, drawn from the Rule of 1923.

## Put it on GitHub (one time)

1. Sign in at github.com. Click **+** (top right), then **New repository**.
2. Name it, for example `third-order`. Choose **Public**. Click **Create repository**.
3. Upload the files. The easiest way is **GitHub Desktop**:
   - In GitHub Desktop: **File → Clone repository**, and pick `third-order`.
   - Copy everything from this zip (the files *and* the folders `data`, `fonts`, `img`) into the cloned folder.
   - Write a summary such as "First upload", click **Commit to main**, then click **Push origin**.
   
   (Uploading in the browser also works: on the repository page click **uploading an existing file** and drag in all the files and folders together. Dragging folders works in Chrome and Edge.)
4. In the repository, open **Settings → Pages**. Under "Branch" choose **main** and **/ (root)**, then click **Save**.
5. After a minute or two the site will be live at `https://YOUR-USERNAME.github.io/third-order/`. Share that link.

## Install it on a phone

- **Android (Chrome)**: open the link, tap **⋮**, then **Add to Home screen** (or **Install app**).
- **iPhone (Safari)**: open the link, tap **Share**, then **Add to Home Screen**.

Open it once while online. After that it works offline.

## Updating later

Replace the changed files and commit and push again. When you update, also change the first line of `sw.js` (for example `top-v5` to `top-v6`) so phones pick up the new version.

## Settings

The ☰ button changes the text size, the theme (light, sepia, dark) and the language (both, Latin only, English only). The app remembers these on each device.
