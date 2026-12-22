# Theme Manager for Home Assistant

[![HACS](https://img.shields.io/badge/HACS-Custom-41BDF5)](https://my.home-assistant.io/redirect/hacs_repository/?owner=Bene2103&repository=HA-ThemeManager&category=integration)

Edit your active YAML theme from the Home Assistant sidebar. Preview colors, card transparency, blur, and background images on your own dashboard before saving. The image gallery shows where uploaded images are used.

**Interface language:** Starting with v0.9.0, Theme Manager follows the language of your Home Assistant profile. German profiles (including German regional variants) use German. All other languages default to English. This applies to the sidebar panel, live editor, image gallery, confirmations, and error messages. Theme names, dashboard names, and file names stay unchanged.

**AI disclosure:** The author used OpenAI Codex to help write the integration, develop automated tests, and prepare this documentation.

## Installation

You need a Home Assistant administrator account, an installed YAML theme, and write access to the theme directory. Back up your themes before you start.

### HACS

1. [Open Theme Manager in HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=Bene2103&repository=HA-ThemeManager&category=integration). Alternatively, open **Custom repositories** from the HACS menu and add `https://github.com/Bene2103/HA-ThemeManager` as an **Integration**.
2. Download **Theme Manager**.
3. Follow the configuration steps below.

Theme Manager is distributed as a custom repository. Its noncommercial license does not meet the [HACS default catalog requirements](https://www.hacs.xyz/docs/publish/include/), so the HACS license check fails.

### Manual installation

Download `theme_manager.zip` from the [latest release](https://github.com/Bene2103/HA-ThemeManager/releases/latest). Extract it into `/config/custom_components/theme_manager/`. Check that `manifest.json` is directly inside that folder.

### Configuration

Add `theme_manager: {}` to `/config/configuration.yaml`. Keep your existing theme configuration if you already have one. For a new setup, the following example loads themes from the `themes` directory. Merge the settings into any existing `frontend` section.

```yaml
frontend:
  themes: !include_dir_merge_named themes

theme_manager: {}
```

Check your configuration and restart Home Assistant. Open **Theme Manager** in the sidebar. The panel loads automatically.

The editor searches `/config/themes/` and its subdirectories for a single `.yaml` file containing the selected theme. Use one theme per file and give each theme a unique name. The editor supports single-line scalar values and optional `light` and `dark` modes. It leaves multiline blocks untouched. Includes, tags, aliases, and anchors inside theme files are unsupported.

## Choose a theme

Select a theme under **My theme** to activate it for your profile. **Automatic** follows the server default. The heading shows the active theme. You can select the built-in Home Assistant theme, but only file-based themes are editable.

**Selecting a theme affects your profile. Saving changes affects everyone using that theme.** If you have unsaved edits, you can cancel a theme switch and save first.

## Customize colors and cards

Choose **Light** or **Dark** for the preview. Each color field shows which modes it affects. The preview switch does not change Home Assistant’s underlying default color scheme.

| Control | What it changes |
| --- | --- |
| **Primary color** | Primary color and existing shades in the same scope |
| **Background** | Background color behind the dashboard image |
| **Cards** | Card color, transparency, and blur |
| **Header** | Header color and opacity |
| **Text** and **Secondary text** | Primary and secondary text colors |

Changing the primary color regenerates existing shades from dark to light, with the selected color in the middle. Click **Generate shades** to rebuild the palette without changing the primary color. The reset arrow restores both the primary color and its shades.

Under **Cards**, 0% **Transparency** means opaque and 100% means transparent. Text and icons keep their own colors. The header uses **Opacity**, where 100% means opaque.

**Blur** is most visible on translucent cards over an image. Set it to 0 px to turn it off. This slider appears when the theme defines `ha-card-backdrop-filter` as `none` or a simple pixel value such as `blur(20px)`. Headers and dialogs that reference the same filter also change. The card reset arrow restores color, transparency, and blur together.

## Preview on a dashboard

Choose a dashboard and click **Live preview**. The preview is local to the current tab. **The dashboard remains interactive. Device controls still operate real devices.** Individual cards, views, and explicit dashboard backgrounds can override theme settings.

- **Collapse** collapses the floating editor. **Edit** opens it again.
- Return to **Theme Manager** in the sidebar to keep editing your draft if the underlying file has not changed.
- **Exit** ends the preview. Reloading the tab or changing the active profile theme can discard unsaved changes.

## Background images

Open **Background image** in the desired mode. Click **Upload image** to upload a JPG, PNG, or GIF up to 9 MiB. Select a thumbnail to use the original image, then choose its position and size. **No image** removes the image from the draft and reveals the background color.

**Uploads are immediate.** Anyone with the direct image URL can view the original without signing in. Discarding the draft leaves the uploaded file in Home Assistant’s shared image library. Click **Save** to apply the selected background to the theme.

For a local path or HTTPS URL, open **Custom image URL**. For example, a file at `/config/www/themes/photo.jpg` is available at `/local/themes/photo.jpg`. Files under `/local/` are publicly accessible and do not appear in the gallery automatically. The installation package contains no background photos.

### Check image usage and delete images

Opening the gallery or clicking **Refresh gallery** checks all images. The gallery lists detected dashboard paths, profile names, and themes below each thumbnail. Changes in your draft appear immediately.

- **In use** means the image is in use.
- **No references found** means the check found no direct references.
- **Status unknown** means the check is pending or failed. Deletion stays disabled while usage is unknown or a reference exists.

To remove an image, first replace it in every affected mode and save. Click **Delete** beneath the thumbnail and confirm. This permanently deletes the original from the shared image library. YAML backups do not contain images.

The editor checks the draft and loaded themes. After confirmation, the server checks registered Lovelace dashboards, including YAML dashboards, saved frontend preferences for all users, and person pictures. A match or a failed check blocks deletion. These checks use internal Home Assistant interfaces. Check the logs if your version is incompatible.

The gallery detects direct image IDs, including nested settings and thumbnail URLs. It may miss dynamically generated addresses, external references, and unsaved edits in other sessions. These safeguards apply only to deletions through Theme Manager.

## Save and restore

**Save** writes changed values as YAML strings, saves the previous file beside the original with a `.yaml.bak` extension, and calls `frontend.reload_themes`. Each save replaces the previous backup.

If another editor changed the file, copy any edits you want to keep before clicking **Reload**. To restore a backup, replace the original `.yaml` file with its `.yaml.bak` copy and run `frontend.reload_themes`.

## Updates

After updating, restart Home Assistant and fully reload any open Theme Manager tabs.

If upgrading from version 0.6 or earlier, remove the old `/local/theme-manager.js` dashboard resource. If you still use the optional legacy dashboard card, change its module URL to `/theme-manager-assets/theme-manager.js` and keep the `file` setting under `theme_manager` instead.

## License

Copyright 2026 Bene2103. Starting with v0.7.0, Theme Manager uses the [PolyForm Noncommercial License 1.0.0](LICENSE). It permits personal use and modifications for noncommercial purposes. Commercial use requires separate permission. Follow the license terms when redistributing the software. A copy of the license is included in the integration directory.
