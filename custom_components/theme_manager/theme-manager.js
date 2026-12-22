if (!customElements.get("theme-manager-panel")) {
let floating;
const messages = {
  themeChanged: {en: "Theme changed. Reload to discard your draft.", de: "Theme gewechselt. Neu laden, um den Entwurf zu verwerfen."},
  auto: {en: "Automatic", de: "Automatisch"},
  server: {en: "Server default", de: "Servervorgabe"},
  defaultOption: {en: "Home Assistant default", de: "Home Assistant Standard"},
  switchConfirm: {en: "Discard unsaved changes and switch themes?", de: "Ungespeicherte Änderungen verwerfen und das Theme wechseln?"},
  unreachable: {en: "Home Assistant is unavailable.", de: "Home Assistant ist nicht erreichbar."},
  switchFailed: {en: "Theme change not confirmed. Check your profile.", de: "Theme-Wechsel nicht bestätigt. Bitte Profil prüfen."},
  collapse: {en: "Collapse", de: "Einklappen"},
  exit: {en: "Exit", de: "Beenden"},
  menu: {en: "☰ Menu", de: "☰ Menü"},
  live: {en: "Live preview", de: "Live im Dashboard"},
  myTheme: {en: "My theme", de: "Mein Theme"},
  mode: {en: "Mode", de: "Modus"},
  light: {en: "Light", de: "Hell"},
  dark: {en: "Dark", de: "Dunkel"},
  home: {en: "My home", de: "Mein Zuhause"},
  temp: {en: "21.5 °C", de: "21,5 °C"},
  living: {en: "Living room", de: "Wohnzimmer"},
  lightOn: {en: "Light on · 65%", de: "Licht an · 65 %"},
  colors: {en: "Colors", de: "Farben"},
  backgroundImage: {en: "Background image", de: "Hintergrundbild"},
  privacy: {en: "JPG, PNG or GIF up to 9 MiB. Uploads stay in Home Assistant. Anyone with the image URL can view them without signing in.", de: "JPG, PNG oder GIF bis 9 MiB. Hochgeladene Bilder bleiben in Home Assistant und sind über ihre Adresse ohne Anmeldung abrufbar."},
  upload: {en: "Upload image", de: "Bild hochladen"},
  refresh: {en: "Refresh gallery", de: "Galerie aktualisieren"},
  gallery: {en: "Images in Home Assistant", de: "Bilder in Home Assistant"},
  customUrl: {en: "Custom image URL", de: "Eigene Bildadresse"},
  url: {en: "Image URL", de: "Bildadresse"},
  placeholder: {en: "/local/themes/image.jpg or https://…", de: "/local/themes/bild.jpg oder https://…"},
  center: {en: "Center", de: "Mitte"},
  top: {en: "Top", de: "Oben"},
  bottom: {en: "Bottom", de: "Unten"},
  left: {en: "Left", de: "Links"},
  right: {en: "Right", de: "Rechts"},
  size: {en: "Size", de: "Größe"},
  cover: {en: "Fill", de: "Ausfüllen"},
  contain: {en: "Fit", de: "Einpassen"},
  clear: {en: "No image", de: "Ohne Bild"},
  reload: {en: "Reload", de: "Neu laden"},
  save: {en: "Save", de: "Speichern"},
  edit: {en: "🎨 Edit", de: "🎨 Bearbeiten"},
  exitConfirm: {en: "Discard your draft and exit the preview?", de: "Entwurf verwerfen und Vorschau beenden?"},
  overview: {en: "Overview", de: "Übersicht"},
  reloadConfirm: {en: "Discard unsaved changes?", de: "Ungespeicherte Änderungen verwerfen?"},
  standard: {en: "Default theme", de: "Standarddesign"},
  saving: {en: "Saving…", de: "Speichere …"},
  loading: {en: "Loading…", de: "Lade …"},
  readOnly: {en: "The default theme cannot be edited. Select an installed theme above.", de: "Das Standarddesign ist nicht bearbeitbar. Wähle oben ein installiertes Theme."},
  changed: {en: "The active theme changed. Please reload.", de: "Aktives Theme geändert. Bitte neu laden."},
  newFile: {en: "The file changed. The latest version has been loaded.", de: "Datei geändert. Aktuelle Version geladen."},
  saved: {en: "Saved · Theme reload requested", de: "Gespeichert · Neuladen angefordert"},
  primary: {en: "Primary color", de: "Hauptfarbe"},
  background: {en: "Background", de: "Hintergrund"},
  cards: {en: "Cards", de: "Karten"},
  header: {en: "Header", de: "Kopfzeile"},
  secondary: {en: "Secondary text", de: "Nebentext"},
  both: {en: "Light and dark", de: "Hell und Dunkel"},
  reset: {en: "Reset {name}", de: "{name} zurücksetzen"},
  generateHint: {en: "Recalculate shades from the current primary color", de: "Abstufungen aus der aktuellen Hauptfarbe neu berechnen"},
  generate: {en: "Generate shades", de: "Abstufungen erzeugen"},
  transparency: {en: "Transparency", de: "Transparenz"},
  opacity: {en: "Opacity", de: "Deckkraft"},
  cardAlpha: {en: "Card transparency", de: "Transparenz Karten"},
  headerAlpha: {en: "Header opacity", de: "Deckkraft Kopfzeile"},
  blur: {en: "Blur", de: "Unschärfe"},
  cardBlur: {en: "Blur behind cards", de: "Unschärfe hinter Karten"},
  dialogs: {en: "Dialogs", de: "Dialoge"},
  blurBoth: {en: "Blur in light and dark modes", de: "Unschärfe für Hell und Dunkel"},
  linked: {en: " · also applies to ", de: " · auch für "},
  and: {en: " and ", de: " und "},
  noColors: {en: "This theme has no supported colors.", de: "Dieses Theme enthält keine unterstützten Farben."},
  loadingGallery: {en: "Loading gallery…", de: "Lade Galerie …"},
  noImages: {en: "No images yet.", de: "Noch keine Bilder vorhanden."},
  galleryError: {en: "Could not load the gallery.", de: "Galerie konnte nicht geladen werden."},
  delete: {en: "Delete", de: "Löschen"},
  deleteNamed: {en: "Delete {name}", de: "{name} löschen"},
  draft: {en: "Draft", de: "Entwurf"},
  used: {en: "In use", de: "Verwendet"},
  unused: {en: "No references found", de: "Keine Treffer"},
  unknown: {en: "Status unknown", de: "Status offen"},
  checkFailed: {en: "Check failed", de: "Prüfung fehlgeschlagen"},
  checking: {en: "Checking usage…", de: "Prüfe Verwendung …"},
  inUse: {en: "This image is still in your draft or a loaded theme. Replace or remove it and save your changes first.", de: "Bild noch im Entwurf oder in einem geladenen Theme verwendet. Bitte zuerst ersetzen oder entfernen und Änderungen speichern."},
  deleteConfirm: {en: "Permanently delete “{name}” from Home Assistant?\n\nDashboards and profiles will be checked first. This cannot be undone.", de: "„{name}“ endgültig aus Home Assistant löschen?\n\nDashboards und Profile werden vor dem Löschen geprüft. Das Löschen lässt sich nicht rückgängig machen."},
  checkingProfiles: {en: "Checking dashboards and profiles…", de: "Prüfe Dashboards und Profile …"},
  blocked: {en: "Deletion blocked. Image used in: ", de: "Nicht gelöscht. Bild wird verwendet in: "},
  deleted: {en: "Image deleted.", de: "Bild gelöscht."},
  lastDeleted: {en: "Image deleted. The gallery is empty.", de: "Bild gelöscht. Galerie ist leer."},
  deleteFailed: {en: "Usage check or deletion failed. Refresh the gallery and check the log.", de: "Prüfung oder Löschen fehlgeschlagen. Bitte Galerie aktualisieren und Protokoll prüfen."},
  fileType: {en: "Choose a JPG, PNG or GIF file up to 9 MiB.", de: "Bitte JPG, PNG oder GIF bis 9 MiB auswählen."},
  uploading: {en: "Uploading image…", de: "Bild wird hochgeladen …"},
  uploaded: {en: "Image uploaded and selected. Save to apply it.", de: "Hochgeladen und ausgewählt. Zum Übernehmen speichern."},
  uploadError: {en: "Upload failed. Check the image and your connection.", de: "Upload fehlgeschlagen. Bitte Bild und Verbindung prüfen."},
  allModes: {en: "Applies to both modes", de: "Gilt für beide Modi"},
  oneMode: {en: "Applies to the selected preview mode", de: "Gilt für den gewählten Vorschaumodus"},
  noImage: {en: "This theme has no background image setting", de: "Kein Bildfeld im Theme"},
  invalidUrl: {en: "Enter a local path starting with / or an HTTPS URL.", de: "Bitte lokalen Pfad ab / oder HTTPS-Adresse angeben."},
  unauthorized: {en: "Only administrators can do this.", de: "Nur für Administratoren."},
  manualReload: {en: "Saved. Please reload themes manually.", de: "Gespeichert. Bitte Themes manuell neu laden."},
  theme_error: {en: "Could not load or save the theme. Check your connection and the log.", de: "Theme konnte nicht geladen oder gespeichert werden. Bitte Verbindung und Protokoll prüfen."},
  yaml_error: {en: "Invalid YAML file. Check the syntax and encoding.", de: "Ungültige YAML-Datei. Bitte Syntax und Kodierung prüfen."},
  file_error: {en: "Could not access the file. Check the path and permissions.", de: "Dateizugriff fehlgeschlagen. Bitte Pfad und Berechtigungen prüfen."},
  single_theme: {en: "The file must contain exactly one theme.", de: "Eine Datei mit genau einem Theme erforderlich."},
  unsupported_yaml: {en: "YAML anchors, aliases and tags are not supported.", de: "YAML-Anker, Aliase und Tags werden nicht unterstützt."},
  invalid_structure: {en: "Invalid theme structure.", de: "Ungültige Theme-Struktur."},
  invalid_key: {en: "Invalid key.", de: "Ungültiger Schlüssel."},
  invalid_modes: {en: "Invalid modes.", de: "Ungültige Modi."},
  unknown_mode: {en: "Unknown mode.", de: "Unbekannter Modus."},
  conflict: {en: "Conflicting values for {name}", de: "Widersprüchliche Werte für {name}"},
  invalid_path: {en: "The file must be under themes/ and end in .yaml.", de: "Datei muss unter themes/ liegen und auf .yaml enden."},
  wrong_theme: {en: "The theme has changed.", de: "Theme wurde gewechselt."},
  stale: {en: "The file has changed. Please reload.", de: "Datei wurde geändert. Bitte neu laden."},
  invalid_field: {en: "Invalid field or empty or excessively long value.", de: "Ungültiges Feld oder leerer bzw. zu langer Wert."},
  validation: {en: "YAML validation failed.", de: "YAML-Prüfung fehlgeschlagen."},
  no_theme: {en: "No active theme detected.", de: "Kein aktives Theme erkannt."},
  missing_theme: {en: "No file found for “{name}” in themes/.", de: "Keine Datei für „{name}“ in themes/ gefunden."},
  duplicate_theme: {en: "Multiple files found for “{name}” in themes/. Choose a unique name.", de: "Mehrere Dateien für „{name}“ in themes/ gefunden. Bitte eindeutigen Namen wählen."},
  userProfile: {en: "User profile", de: "Benutzerprofil"},
  personProfile: {en: "Person profile", de: "Personenprofil"},
  unnamed: {en: "unnamed", de: "ohne Namen"},
};

function profileLanguage(hass) {
  const language = hass?.language || hass?.locale?.language || hass?.selectedLanguage || "en";
  return /^de(?:[-_]|$)/i.test(language) ? "de" : "en";
}

class ThemeManager extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode:"open"});
    this.$ = selector => this.shadowRoot.querySelector(selector);
  }
  setConfig() {}
  t(key,name="") {
    const message = messages[key] || messages.theme_error;
    return message[this.lang].replace("{name}",()=>name);
  }
  usageLabel(item) {
    if (typeof item === "string") return item;
    if (item.kind === "dashboard") return "Dashboard "+(item.name || this.t("overview"));
    return this.t(item.kind)+" "+(item.name || this.t("unnamed"));
  }
  updateLanguage() {
    if (!this.started || this.busy || this.switching || this.lang === profileLanguage(this.ha)) return;
    const dashboard = this.$("#dashboard").value;
    const urlOpen = this.$("details details").open;
    const notice = this.$("output").textContent && this.notice;
    const name = this.noticeName;
    this.galleryRequest = this.usageRequest = null;
    if (this.data) {
      this.initialData = this.data;
      this.draft = {changes:this.changes,revision:this.data.revision,
        mode:this.$("header select").value,open:this.$("details").open};
    }
    this.start();
    if (dashboard) this.$("#dashboard").value = dashboard;
    this.$("details details").open = urlOpen;
    if (this.hasAttribute("mini")) this.$("#mini").textContent = this.t("edit");
    if (notice && this.data) {
      this.notice = notice;
      this.$("output").textContent = this.t(notice,name);
    }
  }
  set hass(value) {
    const previous = this.ha;
    this.ha = value;
    if (this.started && this.$("#theme") && (previous?.themes !== value.themes ||
        previous?.selectedTheme?.theme !== value.selectedTheme?.theme)) this.syncThemeMenu();
    if (this.panel && this.started && this.active !== value.themes?.theme && !this.busy) {
      this.stopLive();
      if (this.count && !this.switching) {
        this.$("output").textContent = this.t("themeChanged");
        this.$("#live").disabled = true; this.$("#save").disabled = true;
      } else this.request();
    }
    if (!this.started && this.isConnected) this.start();
    else this.updateLanguage();
  }
  syncThemeMenu() {
    const menu = this.$("#theme");
    const current = this.ha.themes?.theme;
    const selected = this.ha.selectedTheme?.theme || "";
    const names = new Set(Object.keys(this.ha.themes?.themes || {}));
    if (current) names.add(current);
    names.delete("default");
    const options = [new Option(this.t("auto")+" · "+(current && !selected && current !== "default" ? current : this.t("server")),""),
      new Option(this.t("defaultOption"),"default")];
    for (const name of [...names].sort((a,b)=>a.localeCompare(b,this.lang))) options.push(new Option(name,name));
    menu.replaceChildren(...options);
    menu.value = selected;
    if (menu.selectedIndex < 0) menu.value = "";
    if (this.switching && this.switching.name === selected && (!selected || selected === current)) {
      clearTimeout(this.switching.timer);
      menu.disabled = false;
      if (current === this.active) this.switching = null;
    }
  }
  switchTheme(name) {
    const app = document.querySelector("home-assistant");
    if (!app || (this.count && name !== this.active && !confirm(this.t("switchConfirm")))) {
      this.syncThemeMenu();
      if (!app) this.$("output").textContent = this.t("unreachable");
      return;
    }
    this.$("#theme").disabled = true;
    const timer = setTimeout(()=>{
      this.switching = null;
      this.$("#theme").disabled = false;
      this.syncThemeMenu();
      this.$("output").textContent = this.t("switchFailed");
    },5000);
    this.switching = {name,timer};
    app.dispatchEvent(new CustomEvent("settheme",{detail:{theme:name || undefined},bubbles:true,composed:true}));
  }
  connectedCallback() {
    if (this.ha && !this.started) this.start();
  }
  start() {
    this.lang = profileLanguage(this.ha);
    this.started = true;
    if (this.panel) this.setAttribute("panel","");
    this.shadowRoot.innerHTML = `
      <style>
        ha-card{display:block;padding:18px;font:14px/1.5 system-ui}
        h2{margin:0;font-size:21px} header,footer,.row{display:flex;align-items:center;gap:8px}
        header,footer{justify-content:space-between}
        button,input,select{font:inherit;color:inherit;background:transparent;border:1px solid var(--divider-color,#8886);border-radius:10px;padding:8px;min-width:0}
        button,select,input[type=color]{cursor:pointer} button:disabled{opacity:.5;cursor:default}
        option{background:var(--card-background-color,#fff)}
        input:not([type=color]){flex:1} input[type=color]{padding:2px;width:40px;height:38px}
        #save{background:var(--primary-color);color:var(--text-primary-color,white)}
        #sample{margin-top:12px;padding:18px;border-radius:14px;background:var(--primary-background-color);color:var(--primary-text-color)}
        article{background:var(--ha-card-background,var(--card-background-color));border-radius:var(--ha-card-border-radius,12px);padding:16px;box-shadow:var(--ha-card-box-shadow);backdrop-filter:var(--ha-card-backdrop-filter)}
        b{color:var(--primary-color);float:right;font-size:22px}
        small{color:var(--secondary-text-color);font-size:13px}
        main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(285px,100%),1fr));gap:8px;margin:12px 0 16px}
        section,details{padding:12px;border:1px solid var(--divider-color,#8886);border-radius:14px}
        section label{flex:1;font-weight:600;cursor:pointer}
        label small{display:block;font-weight:400}
        section button{border:none;font-size:20px;line-height:1}
        section input[type=color]{width:46px;height:40px}
        .tones{width:100%;display:flex;align-items:center;gap:8px;padding:8px 0 0;font-size:12px;line-height:1.4}
        .tones span{display:flex;flex:1;height:14px;overflow:hidden;border-radius:6px}
        .tones i{flex:1}
        .opacity{display:flex;align-items:center;gap:6px;margin-top:8px;font-size:12px}
        .opacity input{width:60px;padding:0;accent-color:var(--primary-color)}
        .opacity span{min-width:36px;text-align:right}
        #sample{overflow:hidden}
        #sample div{padding:8px 14px;background:var(--app-header-background-color);margin:-18px -18px 14px}
        #sample i{display:inline-block;width:10px;height:10px;background:var(--primary-color);border-radius:50%;margin-right:8px}
        #sample article{min-height:44px}
        #gallery{margin-bottom:10px}
        output{display:block;margin-top:8px;overflow-wrap:anywhere}
        fieldset{margin:0;padding:0;border:none;min-width:0}

        :host([panel]){display:block;max-width:900px;margin:auto;padding:16px;box-sizing:border-box;overflow:auto;max-height:100dvh}
        :host([floating]){position:fixed;right:10px;bottom:12px;z-index:10000;width:min(385px,94vw);padding:0;max-height:90dvh;overflow:auto;box-shadow:0 6px 32px #0005;border-radius:16px}
        :host([floating]) ha-card{background:#20242a;color:white;--divider-color:#ffffff40;--secondary-text-color:#ccc;--primary-color:#5ac8fa;--text-primary-color:#121820}
        :host([floating]) main{max-height:30dvh;overflow:auto}
        :host([floating][mini]){width:auto}
        :host([mini]) fieldset,:host([mini]) output,:host([mini]) #close{display:none}
        #tools,#bar,details{margin-bottom:10px}
        #tools,.wrap{display:flex;flex-wrap:wrap;gap:6px}
        :host(:not([panel])) #tools,:host(:not([floating])) #bar,:host([floating]) #tools{display:none}
        #image{width:100%;box-sizing:border-box;margin:8px 0}
        #gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(130px,100%),1fr));gap:6px;max-height:320px;overflow:auto;margin-top:8px}
        #gallery button{padding:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px}
        #gallery button{width:100%}
        #gallery .usage{white-space:pre-line;overflow-wrap:anywhere;display:block;font-size:12px;padding:5px 3px;line-height:1.4}
        #gallery .usage strong{display:block}
        #gallery .delete:disabled{color:inherit}
        #gallery .delete{margin-top:3px;color:var(--error-color,#dc4949);padding:7px}
        #gallery img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:6px;margin-bottom:4px}
        #gallery [aria-pressed=true]{box-shadow:inset 0 0 0 2px var(--primary-color)}
        #media{display:block;margin:8px 0}
        summary{cursor:pointer;font-weight:600}
        #sample{background:var(--lovelace-background,none);background-color:var(--primary-background-color)}
        h2{overflow-wrap:anywhere}
        #profile{display:flex;align-items:center;gap:12px;margin:12px 0}
        #theme{flex:1;min-width:0}
        :host(:not([panel])) #profile,:host([floating]) #profile{display:none}
        [hidden]{display:none!important}
      </style>
      <ha-card lang="${this.lang}">
        <div id="bar"><button id="mini">${this.t("collapse")}</button> <button id="close">${this.t("exit")}</button></div>
        <fieldset><div id="tools"><button id="menu">${this.t("menu")}</button><select id="dashboard" aria-label="Dashboard"></select><button id="live" disabled>${this.t("live")}</button></div>
        <label id="profile">${this.t("myTheme")}<select id="theme" aria-label="${this.t("myTheme")}"></select></label>
        <header><h2>Theme Manager</h2><select aria-label="${this.t("mode")}"><option value="light">${this.t("light")}</option><option value="dark">${this.t("dark")}</option></select></header>
        <div id="sample"><div><i></i>${this.t("home")}</div><article><b>${this.t("temp")}</b>${this.t("living")}<br><small>${this.t("lightOn")}</small></article></div>
        <main aria-label="${this.t("colors")}"></main>
        <details><summary>${this.t("backgroundImage")}</summary>
          <small id="hint"></small>
          <small id="media">${this.t("privacy")}</small>
          <input hidden type="file" id="file" accept="image/jpeg,image/png,image/gif">
          <div class="wrap"><button id="upload">${this.t("upload")}</button><button id="refresh">${this.t("refresh")}</button></div>
          <small id="status" role="status"></small>
          <div id="gallery" aria-label="${this.t("gallery")}"></div>
          <details><summary>${this.t("customUrl")}</summary><input id="image" type="text" aria-label="${this.t("url")}" placeholder="${this.t("placeholder")}"></details>
          <div class="wrap"><select id="position" aria-label="Position"><option value="center">${this.t("center")}</option><option value="top">${this.t("top")}</option><option value="bottom">${this.t("bottom")}</option><option value="left">${this.t("left")}</option><option value="right">${this.t("right")}</option></select>
          <select id="size" aria-label="${this.t("size")}"><option value="cover">${this.t("cover")}</option><option value="contain">${this.t("contain")}</option><option value="auto">Original</option></select>
          <button id="clear">${this.t("clear")}</button></div>
        </details>
        <footer><button id="load">${this.t("reload")}</button><button id="save" disabled>${this.t("save")}</button></footer>
      </fieldset><output role="status"></output></ha-card>`;
    this.$("header select").value = this.ha.themes?.darkMode ? "dark" : "light";
    this.$("header select").onchange = () => this.list();
    this.$("#menu").onclick = () => this.dispatchEvent(new CustomEvent("hass-toggle-menu",{bubbles:true,composed:true}));
    this.$("#live").onclick = () => this.float();
    this.$("#mini").onclick = e => e.target.textContent = this.toggleAttribute("mini") ? this.t("edit") : this.t("collapse");
    this.$("#close").onclick = () => {
      if (this.busy || (this.count && !confirm(this.t("exitConfirm")))) return;
      this.stopLive();
      this.remove();
    };
    this.$("#clear").onclick = () => {this.$("#image").value="";this.changeImage();};
    this.$("details").ontoggle = () => {
      if (this.$("details").open) this.loadImages();
    };
    this.$("#refresh").onclick = () => this.loadImages();
    this.$("#upload").onclick = () => this.$("#file").click();
    this.$("#file").onchange = e => {
      const file = e.target.files[0];
      e.target.value = "";
      if (file) this.uploadImage(file);
    };
    for (const id of ["#image","#position","#size"]) this.$(id).onchange = () => this.changeImage();
    if (this.panel) {
      this.syncThemeMenu();
      this.$("#theme").onchange = e => this.switchTheme(e.target.value);
      const panels = Object.values(this.ha.panels || {}).filter(p=>p.component_name==="lovelace");
      for (const p of panels) this.$("#dashboard").add(new Option(p.title || p.url_path,p.url_path));
      if (!panels.length) this.$("#dashboard").add(new Option(this.t("overview"),"lovelace"));
    }
    this.$("#load").onclick = () => {
      if (!this.count || confirm(this.t("reloadConfirm"))) this.request();
    };
    this.$("#save").onclick = () => this.request(true);
    this.request();
  }
  async request(save=false) {
    this.busy = true;
    const previous = this.active;
    this.active = this.panel ? this.ha.themes?.theme : undefined;
    if (this.switching) {
      clearTimeout(this.switching.timer);
      this.switching = null;
      this.$("#theme").disabled = false;
    }
    if (!save && this.panel && (!this.data || previous !== this.active)) {
      this.data = null;
      this.changes = {};
      this.count = 0;
      this.$("#save").disabled = true;
      this.$("#save").textContent = this.t("save");
      this.$("h2").textContent = this.active && this.active !== "default" ? this.active : this.t("standard");
      this.$("header select").value = this.ha.themes?.darkMode ? "dark" : "light";
      this.$("details").open = false;
      this.$("main").replaceChildren();
      for (const node of this.shadowRoot.querySelectorAll("header select,#sample,main,fieldset > details")) node.hidden = true;
    }
    this.$("#live").disabled = true;
    this.$("fieldset").disabled = true;
    const out = this.$("output");
    out.textContent = save ? this.t("saving") : this.t("loading");
    try {
      if (this.panel && (!this.active || this.active==="default")) throw {code:"readOnly"};
      if (this.panel && save && this.active !== this.data.name) throw {code:"changed"};
      const result = this.initialData || await this.ha.callWS({type:"theme_manager/edit",theme:this.active,
        ...(save ? {revision:this.data.revision, changes:this.changes} : {})});
      this.initialData = null; this.data = result;
      this.$("#live").disabled = false;
      this.changes = {};
      if (this.draft) {
        const d = this.draft;
        this.draft = null;
        if (d.revision === result.revision) {
          this.changes = d.changes;
          this.$("header select").value = d.mode;
          this.$("details").open = d.open;
        } else result.warning = "newFile";
      }
      for (const node of this.shadowRoot.querySelectorAll("header select,#sample,main,fieldset > details")) node.hidden = false;
      this.$("h2").textContent = result.name;
      this.list();
      this.notice = result.warning || (save ? "saved" : "");
      out.textContent = this.notice ? this.t(this.notice) : "";
    } catch (error) {
      this.notice = Object.hasOwn(messages,error.code) ? error.code : "theme_error";
      this.noticeName = error.message;
      out.textContent = this.t(this.notice,this.noticeName);
    } finally {
      this.busy = false;
      this.$("fieldset").disabled = false;
      if (this.panel && this.active !== this.ha.themes?.theme) this.hass = this.ha;
      else this.updateLanguage();
    }
  }
  preview() {
    if (!this.data) return;
    const sample = this.$("#sample");
    sample.removeAttribute("style");
    const values = {...this.data.values,...this.changes};
    for (const group of ["global",this.$("header select").value]) {
      for (const [id,value] of Object.entries(values)) {
        const [scope,key] = id.split("/");
        if (scope === group) sample.style.setProperty("--"+key,value);
      }
    }
    if (this.rule) this.rule.cssText = "";
    if (this.rule) for (const key of Array.from(sample.style)) this.rule.setProperty(key,sample.style.getPropertyValue(key),"important");
    const changed = new Set(Object.keys(this.changes).map(id =>
      id.replace(/\/ha-color-primary-(05|[1-9]0|95)$/, "/primary-color")));
    this.count = changed.size;
    this.$("#save").disabled = !this.count || (this.panel && this.data.name !== this.ha.themes?.theme);
    this.$("#save").textContent = this.t("save") + (this.count ? " ("+this.count+")" : "");
  }
  paletteFields(id) {
    const scope = id.split("/")[0];
    return [5,10,20,30,40,50,60,70,80,90,95]
      .map(level => ({level, field:scope+"/ha-color-primary-"+String(level).padStart(2,"0")}))
      .filter(({field})=>Object.hasOwn(this.data.values,field));
  }
  generatePalette(id,hex) {
    // Interpolate in sRGB. Level 50 tracks the selected primary exactly.
    const rgb = hex.slice(1).match(/../g).map(channel=>parseInt(channel,16));
    for (const {level,field} of this.paletteFields(id)) {
      const endpoint = level < 50 ? 0 : 255;
      const weight = Math.abs(level-50)/50;
      this.changes[field] = level === 50 ? "var(--primary-color)" :
        "#"+rgb.map(channel=>Math.round(channel+(endpoint-channel)*weight)
          .toString(16).padStart(2,"0")).join("");
    }
  }
  list() {
    if (!this.data) return;
    this.background();
    this.preview();
    const main = this.$("main");
    main.replaceChildren();
    const fields = [
      [this.t("primary"),"primary-color"],
      [this.t("background"),"primary-background-color"],
      [this.t("cards"),this.field("ha-card-background") ? "ha-card-background" : "card-background-color",true],
      [this.t("header"),"app-header-background-color",true],
      ["Text","primary-text-color"],
      [this.t("secondary"),"secondary-text-color"],
    ];
    this.controls = [];
    for (const [label,key,opacity] of fields) {
      const id = this.field(key);
      if (!id) continue;
      const section = document.createElement("section");
      section.innerHTML = '<div class="row"><input type="color"><label></label><button>↶</button></div>';
      const picker = section.querySelector("input");
      const title = section.querySelector("label");
      const undo = section.querySelector("button");
      title.htmlFor = picker.id = "color-"+this.controls.length;
      title.textContent = label;
      const scope = document.createElement("small");
      scope.textContent = {global:this.t("both"),light:this.t("light"),dark:this.t("dark")}[id.split("/")[0]];
      title.append(scope);
      picker.setAttribute("aria-label",label);
      undo.setAttribute("aria-label",this.t("reset",label));
      const tones = key === "primary-color" ? this.paletteFields(id) : [];
      if (tones.length) {
        const generate = document.createElement("button");
        generate.className = "tones";
        generate.title = this.t("generateHint");
        generate.innerHTML = this.t("generate")+'<span aria-hidden="true"></span>';
        for (const tone of tones) {
          const swatch = document.createElement("i");

          generate.querySelector("span").append(swatch);
        }
        generate.onclick = () => {
          this.generatePalette(id,picker.value);
          this.$("output").textContent = "";
          this.preview();
          this.syncColors();
        };
        section.append(generate);
      }
      undo.onclick = () => {
        for (const {field} of tones) delete this.changes[field];
        if (blur) delete this.changes[blurId];
        delete this.changes[id];
        this.preview();
        this.syncColors();
      };
      const card = key === "ha-card-background" || key === "card-background-color";
      let slider;
      if (opacity) {
        const row = document.createElement("div");
        row.className = "opacity";
        const caption = card ? this.t("transparency") : this.t("opacity");
        row.innerHTML = caption+' <input type="range" min="0" max="100"><span></span>';
        slider = row.querySelector("input");
        slider.setAttribute("aria-label",this.t(card ? "cardAlpha" : "headerAlpha"));
        section.append(row);
      }
      const blurId = card && this.field("ha-card-backdrop-filter");
      const original = blurId && this.data.values[blurId].trim();
      const match = original && original.match(/^blur\((\d+(?:\.\d+)?)px\)$/i);
      let blur;
      if (original === "none" || match) {
        const row = document.createElement("div");
        row.className = "opacity";
        row.innerHTML = `${this.t("blur")} <input type="range" min="0" aria-label="${this.t("cardBlur")}"><span></span>`;
        blur = row.querySelector("input");
        blur.max = Math.max(40, Number(match?.[1] || 0));
        blur.step = match?.[1].includes(".") ? "0.1" : "1";
        blur.oninput = () => {
          const value = Number(blur.value);
          if (value === Number(match?.[1] || 0)) delete this.changes[blurId];
          else this.changes[blurId] = value ? "blur("+value+"px)" : "none";
          this.$("output").textContent = "";
          this.preview();
          this.syncColors();
        };
        section.append(row);
        const linked = [
          ["app-header-backdrop-filter",this.t("header")],
          ["ha-dialog-surface-backdrop-filter",this.t("dialogs")]
        ].filter(([name])=>this.data.values[this.field(name)]?.includes("--ha-card-backdrop-filter"));
        const note = document.createElement("small");
        note.textContent = (blurId.startsWith("global/") ? this.t("blurBoth") : this.t("blur")) +
          (linked.length ? this.t("linked")+linked.map(entry=>entry[1]).join(this.t("and")) : "");
        if (linked.length || blurId.startsWith("global/")) section.append(note);
      }
      const control = {id,key,picker,slider,undo,tones,card,blur,blurId,strip:section.querySelector(".tones span")};
      this.controls.push(control);
      const change = () => {
        if (tones.length) this.generatePalette(id,picker.value);
        const alpha = slider ? (card ? 100-Number(slider.value) : Number(slider.value))/100 : control.alpha;
        const rgb = picker.value.slice(1).match(/../g).map(x=>parseInt(x,16));
        this.changes[id] = alpha === 1 ? picker.value : "rgba("+rgb.join(", ")+", "+alpha+")";
        this.$("output").textContent = "";
        this.preview();
        this.syncColors();
      };
      picker.oninput = change;
      if (slider) slider.oninput = change;
      main.append(section);
    }
    this.syncColors();
    if (!main.childElementCount) main.textContent = this.t("noColors");
  }
  syncColors() {
    // Let the browser resolve theme references without changing linked palette entries.
    const probe = document.createElement("span");
    // The floating ha-card may not have rendered its slot yet. Resolve the
    // same theme variables directly in our connected shadow root.
    probe.style.cssText = this.$("#sample").style.cssText;
    probe.style.position = "absolute";
    probe.style.visibility = "hidden";
    this.shadowRoot.append(probe);
    const ctx = document.createElement("canvas").getContext("2d",{willReadFrequently:true});
    for (const c of this.controls) {
      c.tones.forEach(({field},i)=>{
        probe.style.color = "var(--"+field.split("/")[1]+")";
        c.strip.children[i].style.backgroundColor = getComputedStyle(probe).color;
      });
      probe.style.color = "var(--"+c.key+")";
      const color = getComputedStyle(probe).color;
      ctx.fillStyle = color;
      ctx.clearRect(0,0,1,1);
      ctx.fillRect(0,0,1,1);
      const channels = color.match(/^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/);
      const rgba = ctx.getImageData(0,0,1,1).data;
      const rgb = channels ? channels.slice(1,4).map(Number) : Array.from(rgba.slice(0,3));
      const hex = "#"+rgb.map(n=>n.toString(16).padStart(2,"0")).join("");
      if (c.picker.value !== hex) c.picker.value = hex;
      c.alpha = channels ? Number(channels[4] ?? 1) : rgba[3]/255;
      if (c.slider) {
        c.slider.value = c.card ? 100-Math.round(c.alpha*100) : Math.round(c.alpha*100);
        c.slider.nextElementSibling.textContent = c.slider.value+" %";
      }
      if (c.blur) {
        const filter = this.changes[c.blurId] ?? this.data.values[c.blurId];
        c.blur.value = filter.match(/[\d.]+/)?.[0] ?? 0;
        c.blur.nextElementSibling.textContent = c.blur.value+" px";
      }
      c.undo.disabled = !(c.blurId in this.changes) && !(c.id in this.changes) && !c.tones.some(({field})=>field in this.changes);
    }
    probe.remove();
  }
  field(key) {
    return [this.$("header select").value,"global"].map(scope=>scope+"/"+key)
      .find(id=>Object.hasOwn(this.data.values,id));
  }
  async loadImages() {
    const request = this.galleryRequest = Symbol();
    const status = this.$("#status");
    this.usageRequest = null; this.usage = null; this.markImage();
    status.textContent = this.t("loadingGallery");
    try {
      const images = await this.ha.callWS({type:"image/list"});
      if (request !== this.galleryRequest) return;
      this.images = images.slice().reverse();
      this.showImages();
      this.refreshUsage();
      status.textContent = images.length ? "" : this.t("noImages");
    } catch {
      if (request !== this.galleryRequest) return;
      this.usage = {}; this.markImage();
      status.textContent = this.t("galleryError");
    }
  }
  showImages() {
    const grid = this.$("#gallery");
    grid.replaceChildren();
    for (const item of this.images) {
      if (!/^[\w-]+$/.test(item.id)) continue;
      const base = "/api/image/serve/"+item.id+"/";
      const button = document.createElement("button");
      button.title = item.name || this.t("background");
      button.dataset.url = base+"original";
      const img = document.createElement("img");
      img.loading = "lazy";
      img.alt = "";
      img.src = base+"256x256";
      button.append(img,button.title);
      button.onclick = () => {
        this.$("#image").value = button.dataset.url;
        this.changeImage();
      };
      const tile = document.createElement("div");
      const remove = document.createElement("button");
      remove.className = "delete";
      remove.textContent = this.t("delete");
      remove.setAttribute("aria-label",this.t("deleteNamed",button.title));
      remove.onclick = () => this.deleteImage(item);
      const usage = document.createElement("small");
      usage.className = "usage";
      button.dataset.id = item.id;
      tile.append(button,usage,remove);
      grid.append(tile);
    }
    this.markImage();
  }
  async refreshUsage() {
    const token = this.usageRequest = Symbol();
    this.usage = null;
    this.markImage();
    try {
      const usage = await this.ha.callWS({type:"theme_manager/image_usage"});
      if (token !== this.usageRequest) return;
      this.usage = usage || {};
    } catch {
      if (token !== this.usageRequest) return;
      this.usage = {};
    }
    this.markImage();
  }
  localUsage(id) {
    const labels = new Set();
    const matches = value => String(value).includes("/api/image/serve/"+id+"/") ||
      String(value).includes("media-source://image_upload/"+id);
    const modes = {light:this.t("light"),dark:this.t("dark"),global:"Global"};
    for (const [name,theme] of Object.entries(this.ha.themes?.themes || {})) {
      if (matches(JSON.stringify(theme))) labels.add("Theme "+name);
    }
    for (const [fields,label] of [[this.data?.values,"Theme "+this.data?.name],[this.changes,this.t("draft")]]) {
      for (const [key,value] of Object.entries(fields || {})) {
        if (matches(value)) {
          labels.delete(label);
          labels.add(label+" · "+modes[key.split("/")[0]]);
        }
      }
    }
    return [...labels];
  }
  markImage() {
    for (const button of this.$("#gallery").querySelectorAll("[data-url]")) {
      const id = button.dataset.id;
      const remote = this.usage?.[id];
      const verified = Array.isArray(remote);
      const uses = this.localUsage(id).concat(verified ? remote.map(item=>this.usageLabel(item)) : []);
      const badge = document.createElement("strong");
      badge.textContent = uses.length ? this.t("used") : verified ? this.t("unused") : this.t("unknown");
      if (!verified) uses.push(this.usage ? this.t("checkFailed") : this.t("checking"));
      button.parentElement.querySelector(".usage").replaceChildren(badge,uses.join("\n"));
      button.parentElement.querySelector(".delete").disabled = !!uses.length;
      button.disabled = !this.imageId;
      button.setAttribute("aria-pressed",String(button.dataset.url === this.$("#image").value));
    }
  }
  async deleteImage(item) {
    if (this.busy || !this.data || !item.id) return;
    const status = this.$("#status");
    const refs = JSON.stringify([this.data.values,this.changes,this.ha.themes?.themes]);
    if (refs.includes("/api/image/serve/"+item.id+"/") || refs.includes("media-source://image_upload/"+item.id)) {
      status.textContent = this.t("inUse");
      return;
    }
    if (!confirm(this.t("deleteConfirm",item.name || this.t("background")))) return;
    this.busy = true;
    this.galleryRequest = null;
    this.$("fieldset").disabled = true;
    status.textContent = this.t("checkingProfiles");
    try {
      const result = await this.ha.callWS({type:"theme_manager/delete_image",image_id:item.id});
      if (!Array.isArray(result?.used_by)) throw Error();
      if (result.used_by.length) {
        this.usage[item.id] = result.used_by; this.markImage();
        status.textContent = this.t("blocked")+result.used_by.map(item=>this.usageLabel(item)).join(", ");
        return;
      }
      this.images = this.images.filter(image=>image.id!==item.id);
      this.showImages();
      this.refreshUsage();
      status.textContent = this.images.length ? this.t("deleted") : this.t("lastDeleted");
    } catch {
      status.textContent = this.t("deleteFailed");
    } finally {
      this.busy = false;
      this.$("fieldset").disabled = false;
      if (this.panel && this.active !== this.ha.themes?.theme) this.hass = this.ha;
      else this.updateLanguage();
    }
  }
  async uploadImage(file) {
    const status = this.$("#status");
    if (!["image/jpeg","image/png","image/gif"].includes(file.type) ||
        !file.size || file.size > 9*1024*1024) {
      status.textContent = this.t("fileType");
      return;
    }
    this.busy = true;
    this.$("fieldset").disabled = true;
    status.textContent = this.t("uploading");
    try {
      const body = new FormData();
      body.append("file",file);
      const response = await this.ha.fetchWithAuth("/api/image/upload",{method:"POST",body});
      if (!response.ok) throw Error();
      const item = await response.json();
      if (!item.id || !/^[\w-]+$/.test(item.id)) throw Error();
      this.galleryRequest = null;
      this.images = [item,...(this.images || []).filter(i=>i.id!==item.id)];
      this.showImages();
      this.refreshUsage();
      this.$("#gallery").scrollTop = 0;
      this.$("#image").value = "/api/image/serve/"+item.id+"/original";
      this.changeImage();
      status.textContent = this.t("uploaded");
    } catch {
      status.textContent = this.t("uploadError");
    } finally {
      this.busy = false;
      this.$("fieldset").disabled = false;
      if (this.panel && this.active !== this.ha.themes?.theme) this.hass = this.ha;
      else this.updateLanguage();
    }
  }
  background() {
    if (!this.data) return;
    const id = this.field("background-image") || this.field("lovelace-background");
    this.imageId = id;
    const value = this.changes[id] ?? this.data.values[id] ?? "";
    this.$("#hint").textContent = id ? (id.startsWith("global/") ? this.t("allModes") : this.t("oneMode")) : this.t("noImage");
    for (const key of ["#image","#position","#size","#clear"]) this.$(key).disabled = !id;
    this.$("#image").value = value.match(/url\(\s*['"]?(.*?)['"]?\s*\)/i)?.[1] || "";
    this.$("#position").value = value.match(/^(top|bottom|left|right|center)\b/)?.[1] || "center";
    this.$("#size").value = value.match(/\/\s*(cover|contain|auto)\b/)?.[1] || "cover";
    this.$("#upload").disabled = !id;
    this.markImage();
  }
  changeImage() {
    const url = this.$("#image").value.trim();
    if (url && (!/^(\/(?!\/)|https:\/\/)/i.test(url) || /["'\\\n\r]/.test(url))) {
      this.$("output").textContent = this.t("invalidUrl");
      return;
    }
    const value = url ? this.$("#position").value+' / '+this.$("#size").value+' no-repeat fixed url("'+url+'")' : "none";
    if (value === this.data.values[this.imageId]) delete this.changes[this.imageId];
    else this.changes[this.imageId] = value;
    this.$("output").textContent = "";
    this.list();
  }
  float() {
    const path = this.$("#dashboard").value;
    if (!/^[\w-]+$/.test(path)) return;
    const editor = document.createElement("theme-manager-floating");
    editor.panel = true;
    editor.ha = this.ha;
    editor.started = true;
    editor.setAttribute("floating","");
    editor.initialData = this.data;
    editor.draft = {changes:this.changes,revision:this.data.revision,mode:this.$("header select").value,
      open:this.$("details").open};
    floating = editor;
    document.body.append(editor);
    editor.sheet = document.createElement("style");
    document.head.append(editor.sheet);
    editor.sheet.sheet.insertRule(":root {}");
    editor.rule = editor.sheet.sheet.cssRules[0].style;
    editor.start();
    editor.timer = setInterval(()=>{
      const latest = document.querySelector("home-assistant")?.hass;
      if (latest && (latest.themes?.theme !== editor.active || latest.user?.id !== editor.ha.user?.id)) {
        editor.stopLive();
        editor.remove();
      } else if (latest && profileLanguage(latest) !== editor.lang) editor.hass = latest;
    },1000);
    history.pushState(null,"","/"+path);
    window.dispatchEvent(new CustomEvent("location-changed"));
  }
  stopLive() {
    if (floating !== this) return;
    clearInterval(this.timer);
    this.sheet?.remove();
    this.rule = null;
    floating = null;
  }
}
class ThemePanel extends ThemeManager {
  constructor() {super(); this.panel = true;}
  connectedCallback() {
    if (floating) {
      this.draft = floating.data ? {changes:floating.changes,revision:floating.data.revision,
        mode:floating.$("header select").value,open:floating.$("details").open} : floating.draft;
      floating.stopLive();
      document.querySelector("theme-manager-floating")?.remove();
      if (this.started) this.request();
    }
    super.connectedCallback();
  }
}
if (!customElements.get("theme-manager")) customElements.define("theme-manager",ThemeManager);
customElements.define("theme-manager-floating",class extends ThemeManager {});
customElements.define("theme-manager-panel",ThemePanel);
}
