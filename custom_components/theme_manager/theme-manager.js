if (!customElements.get("theme-manager-panel")) {
let floating;
class ThemeManager extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode:"open"});
    this.$ = selector => this.shadowRoot.querySelector(selector);
  }
  setConfig() {}
  set hass(value) {
    this.ha = value;
    if (this.panel && this.started && this.active !== value.themes?.theme && !this.busy) {
      this.stopLive();
      if (this.count) {
        this.$("output").textContent = "Theme gewechselt. Neu laden, um den Entwurf zu verwerfen.";
        this.$("#live").disabled = true; this.$("#save").disabled = true;
      } else this.request();
    }
    if (!this.started && this.isConnected) this.start();
  }
  connectedCallback() {
    if (this.ha && !this.started) this.start();
  }
  start() {
    this.started = true;
    if (this.panel) this.setAttribute("panel","");
    this.shadowRoot.innerHTML = `
      <style>
        ha-card{display:block;padding:18px;font:14px/1.5 system-ui}
        h2{margin:0;font-size:21px} header,footer,.row,nav{display:flex;align-items:center;gap:8px}
        header,footer{justify-content:space-between} nav{margin:12px 0}
        button,input,select{font:inherit;color:inherit;background:transparent;border:1px solid var(--divider-color,#8886);border-radius:10px;padding:8px;min-width:0}
        button,select,input[type=color]{cursor:pointer} button:disabled{opacity:.5;cursor:default}
        option{background:var(--card-background-color,#fff)}
        input:not([type=color]){flex:1} input[type=color]{padding:2px;width:40px;height:38px}
        #save{background:var(--primary-color);color:var(--text-primary-color,white)}
        #sample{margin-top:12px;padding:18px;border-radius:14px;background:var(--primary-background-color);color:var(--primary-text-color)}
        article{background:var(--ha-card-background,var(--card-background-color));border-radius:var(--ha-card-border-radius,12px);padding:16px;box-shadow:var(--ha-card-box-shadow);backdrop-filter:var(--ha-card-backdrop-filter)}
        b{color:var(--primary-color);float:right;font-size:22px}
        small{color:var(--secondary-text-color);font-size:13px}
        main{max-height:42vh;overflow:auto;margin-bottom:12px}
        section{padding:6px 3px} section.changed label{color:var(--primary-color)}
        label{display:block;font-size:13px;overflow-wrap:anywhere;margin-bottom:4px}
        output{display:block;margin-top:8px;overflow-wrap:anywhere}
        fieldset{margin:0;padding:0;border:none;min-width:0}

        :host([panel]){display:block;max-width:900px;margin:auto;padding:16px;box-sizing:border-box;overflow:auto;max-height:100dvh}
        :host([floating]){position:fixed;right:10px;bottom:12px;z-index:10000;width:min(385px,94vw);padding:0;max-height:90dvh;overflow:auto;box-shadow:0 6px 32px #0005;border-radius:16px}
        :host([floating]) ha-card{background:#20242a;color:white;--divider-color:#ffffff40;--secondary-text-color:#ccc;--primary-color:#5ac8fa;--text-primary-color:#121820}
        :host([floating]) main{max-height:25vh}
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
      </style>
      <ha-card>
        <div id="bar"><button id="mini">Einklappen</button> <button id="close">Beenden</button></div>
        <fieldset><div id="tools"><button id="menu">☰ Menü</button><select id="dashboard" aria-label="Dashboard"></select><button id="live" disabled>Live im Dashboard</button></div>
        <header><h2>Theme Manager</h2><select aria-label="Vorschau"><option value="light">Hell</option><option value="dark">Dunkel</option></select></header>
        <div id="sample"><article><b>21,5 °C</b>Wohnzimmer<br><small>Licht an · 65 %</small></article></div>
        <details><summary>Hintergrund</summary>
          <small id="hint"></small>
          <small id="media">JPG, PNG oder GIF bis 9 MiB. Hochgeladene Bilder bleiben in Home Assistant und sind über ihre Adresse ohne Anmeldung abrufbar.</small>
          <input hidden type="file" id="file" accept="image/jpeg,image/png,image/gif">
          <div class="wrap"><button id="upload">Bild hochladen</button><button id="refresh">Galerie aktualisieren</button></div>
          <small id="status" role="status"></small>
          <div id="gallery" aria-label="Bilder in Home Assistant"></div>
          <input id="image" type="text" aria-label="Bildadresse" placeholder="/local/themes/bild.jpg oder https://…">
          <div class="wrap"><select id="position" aria-label="Position"><option value="center">Mitte</option><option value="top">Oben</option><option value="bottom">Unten</option><option value="left">Links</option><option value="right">Rechts</option></select>
          <select id="size" aria-label="Größe"><option value="cover">Ausfüllen</option><option value="contain">Einpassen</option><option value="auto">Original</option></select>
          <button id="clear">Ohne Bild</button><button id="color">Farbe bearbeiten</button></div>
        </details><nav><select aria-label="Bereich" id="group"><option value="global">Global</option><option value="light">Hell</option><option value="dark">Dunkel</option></select>
        <input type="search" placeholder="Variable suchen" aria-label="Variable suchen"></nav>
        <main></main>
        <footer><button id="load">Neu laden</button><button id="save" disabled>Speichern</button></footer>
      </fieldset><output role="status"></output></ha-card>`;
    this.$("header select").value = this.ha.themes?.darkMode ? "dark" : "light";
    this.$("header select").onchange = () => {this.background(); this.preview();};
    this.$("#menu").onclick = () => this.dispatchEvent(new CustomEvent("hass-toggle-menu",{bubbles:true,composed:true}));
    this.$("#live").onclick = () => this.float();
    this.$("#mini").onclick = e => e.target.textContent = this.toggleAttribute("mini") ? "🎨 Bearbeiten" : "Einklappen";
    this.$("#close").onclick = () => {
      if (this.busy || (this.count && !confirm("Entwurf verwerfen und Vorschau beenden?"))) return;
      this.stopLive();
      this.remove();
    };
    this.$("#color").onclick = () => {
      this.$("#group").value = this.field("primary-background-color")?.split("/")[0] || "global";
      this.$("nav input").value = "primary-background-color";
      this.list();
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
      const panels = Object.values(this.ha.panels || {}).filter(p=>p.component_name==="lovelace");
      for (const p of panels) this.$("#dashboard").add(new Option(p.title || p.url_path,p.url_path));
      if (!panels.length) this.$("#dashboard").add(new Option("Übersicht","lovelace"));
    }
    this.$("#group").onchange = e => {
      if(e.target.value !== "global") this.$("header select").value = e.target.value;
      this.list();
    };
    this.$("nav input").oninput = () => this.list();
    this.$("#load").onclick = () => {
      if (!this.count || confirm("Ungespeicherte Änderungen verwerfen?")) this.request();
    };
    this.$("#save").onclick = () => this.request(true);
    this.request();
  }
  async request(save=false) {
    this.busy = true;
    this.active = this.panel ? this.ha.themes?.theme : undefined;
    this.$("#live").disabled = true;
    this.$("fieldset").disabled = true;
    const out = this.$("output");
    out.textContent = save ? "Speichere …" : "Lade …";
    try {
      if (this.panel && (!this.active || this.active==="default")) throw Error("Bitte im Profil ein installiertes YAML-Theme auswählen und neu laden.");
      if (this.panel && save && this.active !== this.data.name) throw Error("Aktives Theme geändert. Bitte neu laden.");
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
          this.$("#group").value = d.group;
          this.$("nav input").value = d.query;
          this.$("details").open = d.open;
        } else result.warning = "Datei geändert. Aktuelle Version geladen.";
      }
      this.$("h2").textContent = result.name;
      this.list();
      out.textContent = result.warning || (save ? "Gespeichert · Neuladen angefordert" : "");
    } catch (error) {
      out.textContent = error.message || String(error);
    } finally {
      this.busy = false;
      this.$("fieldset").disabled = false;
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
    this.count = Object.keys(this.changes).length;
    this.$("#save").disabled = !this.count || (this.panel && this.data.name !== this.ha.themes?.theme);
    this.$("#save").textContent = this.count ? "Speichern ("+this.count+")" : "Speichern";
  }
  list() {
    if (!this.data) return;
    this.background();
    this.preview();
    const main = this.$("main");
    main.replaceChildren();
    const query = this.$("nav input").value.trim().toLowerCase();
    for (const [id,original] of Object.entries(this.data.values)) {
      const [group,key] = id.split("/");
      if (group !== this.$("#group").value || !key.toLowerCase().includes(query)) continue;
      const section = document.createElement("section");
      section.innerHTML = '<label></label><div class="row"><input type="color" aria-label="Farbe"><input type="text"><button title="Zurücksetzen">↶</button></div>';
      const [picker,input] = section.querySelectorAll("input");
      section.querySelector("label").textContent = key;
      section.querySelector("label").htmlFor = input.id = id;
      input.value = this.changes[id] ?? original;
      const sync = () => {
        section.classList.toggle("changed",id in this.changes);
        const value = input.value.trim();
        picker.hidden = !/^(#([a-f\d]{3}|[a-f\d]{6})|rgba?\([\d.,\s]+\)|white|black)$/i.test(value) || !CSS.supports("color",value);
        if (!picker.hidden) {
          const ctx = document.createElement("canvas").getContext("2d");
          ctx.fillStyle = value.replace(/^rgba\((.+),[^,]+\)$/i,"rgb($1)");
          picker.value = ctx.fillStyle;
        }
      };
      input.oninput = () => {
        if (input.value === original) delete this.changes[id];
        else this.changes[id] = input.value;
        this.$("output").textContent = "";
        sync();
        this.background();
        this.preview();
      };
      picker.oninput = () => {
        const alpha = input.value.trim().match(/^rgba\(.+,\s*([\d.]+)\)$/i);
        const rgb = picker.value.slice(1).match(/../g).map(x=>parseInt(x,16));
        input.value = alpha ? "rgba("+rgb.join(", ")+", "+alpha[1]+")" : picker.value;
        input.oninput();
      };
      section.querySelector("button").onclick = () => { input.value = original; input.oninput(); };
      sync();
      main.append(section);
    }
    if (!main.childElementCount) main.textContent = "Keine passenden Variablen in diesem Bereich.";
  }

  field(key) {
    return [this.$("header select").value,"global"].map(scope=>scope+"/"+key)
      .find(id=>Object.hasOwn(this.data.values,id));
  }
  async loadImages() {
    const request = this.galleryRequest = Symbol();
    const status = this.$("#status");
    this.usageRequest = null; this.usage = null; this.markImage();
    status.textContent = "Lade Galerie …";
    try {
      const images = await this.ha.callWS({type:"image/list"});
      if (request !== this.galleryRequest) return;
      this.images = images.slice().reverse();
      this.showImages();
      this.refreshUsage();
      status.textContent = images.length ? "" : "Noch keine Bilder vorhanden.";
    } catch {
      if (request !== this.galleryRequest) return;
      this.usage = {}; this.markImage();
      status.textContent = "Galerie konnte nicht geladen werden.";
    }
  }
  showImages() {
    const grid = this.$("#gallery");
    grid.replaceChildren();
    for (const item of this.images) {
      if (!/^[\w-]+$/.test(item.id)) continue;
      const base = "/api/image/serve/"+item.id+"/";
      const button = document.createElement("button");
      button.title = item.name || "Hintergrund";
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
      remove.textContent = "Löschen";
      remove.setAttribute("aria-label",button.title+" löschen");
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
    const modes = {light:"Hell",dark:"Dunkel",global:"Global"};
    for (const [name,theme] of Object.entries(this.ha.themes?.themes || {})) {
      if (matches(JSON.stringify(theme))) labels.add("Theme "+name);
    }
    for (const [fields,label] of [[this.data?.values,"Theme "+this.data?.name],[this.changes,"Entwurf"]]) {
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
      const uses = this.localUsage(id).concat(verified ? remote : []);
      const badge = document.createElement("strong");
      badge.textContent = uses.length ? "Verwendet" : verified ? "Keine Treffer" : "Status offen";
      if (!verified) uses.push(this.usage ? "Prüfung fehlgeschlagen" : "Prüfe Verwendung …");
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
      status.textContent = "Bild noch im Entwurf oder in einem geladenen Theme verwendet. Bitte zuerst ersetzen oder entfernen und Änderungen speichern.";
      return;
    }
    if (!confirm("„"+(item.name || "Hintergrund")+"“ endgültig aus Home Assistant löschen?\n\nDashboards und Profile werden vor dem Löschen geprüft. Das Löschen lässt sich nicht rückgängig machen.")) return;
    this.busy = true;
    this.galleryRequest = null;
    this.$("fieldset").disabled = true;
    status.textContent = "Prüfe Dashboards und Profile …";
    try {
      const result = await this.ha.callWS({type:"theme_manager/delete_image",image_id:item.id});
      if (!Array.isArray(result?.used_by)) throw Error();
      if (result.used_by.length) {
        this.usage[item.id] = result.used_by; this.markImage();
        status.textContent = "Nicht gelöscht. Bild wird verwendet in: "+result.used_by.join(", ");
        return;
      }
      this.images = this.images.filter(image=>image.id!==item.id);
      this.showImages();
      this.refreshUsage();
      status.textContent = this.images.length ? "Bild gelöscht." : "Bild gelöscht. Galerie ist leer.";
    } catch {
      status.textContent = "Prüfung oder Löschen fehlgeschlagen. Bitte Galerie aktualisieren und Protokoll prüfen.";
    } finally {
      this.busy = false;
      this.$("fieldset").disabled = false;
    }
  }
  async uploadImage(file) {
    const status = this.$("#status");
    if (!["image/jpeg","image/png","image/gif"].includes(file.type) ||
        !file.size || file.size > 9*1024*1024) {
      status.textContent = "Bitte JPG, PNG oder GIF bis 9 MiB auswählen.";
      return;
    }
    this.busy = true;
    this.$("fieldset").disabled = true;
    status.textContent = "Bild wird hochgeladen …";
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
      status.textContent = "Hochgeladen und ausgewählt. Zum Übernehmen speichern.";
    } catch {
      status.textContent = "Upload fehlgeschlagen. Bitte Bild und Verbindung prüfen.";
    } finally {
      this.busy = false;
      this.$("fieldset").disabled = false;
    }
  }
  background() {
    if (!this.data) return;
    const id = this.field("background-image") || this.field("lovelace-background");
    this.imageId = id;
    const value = this.changes[id] ?? this.data.values[id] ?? "";
    this.$("#hint").textContent = id ? (id.startsWith("global/") ? "Gilt für beide Modi" : "Gilt für den gewählten Vorschaumodus") : "Kein Bildfeld im Theme";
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
      this.$("output").textContent = "Bitte lokalen Pfad ab / oder HTTPS-Adresse angeben.";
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
      group:this.$("#group").value,query:this.$("nav input").value,open:this.$("details").open};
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
      }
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
        mode:floating.$("header select").value,group:floating.$("#group").value,
        query:floating.$("nav input").value,open:floating.$("details").open} : floating.draft;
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
