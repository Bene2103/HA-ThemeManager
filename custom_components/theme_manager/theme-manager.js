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
    const previous = this.ha;
    this.ha = value;
    if (this.started && this.$("#theme") && (previous?.themes !== value.themes ||
        previous?.selectedTheme?.theme !== value.selectedTheme?.theme)) this.syncThemeMenu();
    if (this.panel && this.started && this.active !== value.themes?.theme && !this.busy) {
      this.stopLive();
      if (this.count && !this.switching) {
        this.$("output").textContent = "Theme gewechselt. Neu laden, um den Entwurf zu verwerfen.";
        this.$("#live").disabled = true; this.$("#save").disabled = true;
      } else this.request();
    }
    if (!this.started && this.isConnected) this.start();
  }
  syncThemeMenu() {
    const menu = this.$("#theme");
    const current = this.ha.themes?.theme;
    const selected = this.ha.selectedTheme?.theme || "";
    const names = new Set(Object.keys(this.ha.themes?.themes || {}));
    if (current) names.add(current);
    names.delete("default");
    const options = [new Option("Automatisch · "+(current && !selected && current !== "default" ? current : "Servervorgabe"),""),
      new Option("Home Assistant Standard","default")];
    for (const name of [...names].sort((a,b)=>a.localeCompare(b,"de"))) options.push(new Option(name,name));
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
    if (!app || (this.count && name !== this.active && !confirm("Ungespeicherte Änderungen verwerfen und das Theme wechseln?"))) {
      this.syncThemeMenu();
      if (!app) this.$("output").textContent = "Home Assistant ist nicht erreichbar.";
      return;
    }
    this.$("#theme").disabled = true;
    const timer = setTimeout(()=>{
      this.switching = null;
      this.$("#theme").disabled = false;
      this.syncThemeMenu();
      this.$("output").textContent = "Theme-Wechsel nicht bestätigt. Bitte Profil prüfen.";
    },5000);
    this.switching = {name,timer};
    app.dispatchEvent(new CustomEvent("settheme",{detail:{theme:name || undefined},bubbles:true,composed:true}));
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
      <ha-card>
        <div id="bar"><button id="mini">Einklappen</button> <button id="close">Beenden</button></div>
        <fieldset><div id="tools"><button id="menu">☰ Menü</button><select id="dashboard" aria-label="Dashboard"></select><button id="live" disabled>Live im Dashboard</button></div>
        <label id="profile">Mein Theme<select id="theme" aria-label="Mein Theme"></select></label>
        <header><h2>Theme Manager</h2><select aria-label="Modus"><option value="light">Hell</option><option value="dark">Dunkel</option></select></header>
        <div id="sample"><div><i></i>Mein Zuhause</div><article><b>21,5 °C</b>Wohnzimmer<br><small>Licht an · 65 %</small></article></div>
        <main aria-label="Farben"></main>
        <details><summary>Hintergrundbild</summary>
          <small id="hint"></small>
          <small id="media">JPG, PNG oder GIF bis 9 MiB. Hochgeladene Bilder bleiben in Home Assistant und sind über ihre Adresse ohne Anmeldung abrufbar.</small>
          <input hidden type="file" id="file" accept="image/jpeg,image/png,image/gif">
          <div class="wrap"><button id="upload">Bild hochladen</button><button id="refresh">Galerie aktualisieren</button></div>
          <small id="status" role="status"></small>
          <div id="gallery" aria-label="Bilder in Home Assistant"></div>
          <details><summary>Eigene Bildadresse</summary><input id="image" type="text" aria-label="Bildadresse" placeholder="/local/themes/bild.jpg oder https://…"></details>
          <div class="wrap"><select id="position" aria-label="Position"><option value="center">Mitte</option><option value="top">Oben</option><option value="bottom">Unten</option><option value="left">Links</option><option value="right">Rechts</option></select>
          <select id="size" aria-label="Größe"><option value="cover">Ausfüllen</option><option value="contain">Einpassen</option><option value="auto">Original</option></select>
          <button id="clear">Ohne Bild</button></div>
        </details>
        <footer><button id="load">Neu laden</button><button id="save" disabled>Speichern</button></footer>
      </fieldset><output role="status"></output></ha-card>`;
    this.$("header select").value = this.ha.themes?.darkMode ? "dark" : "light";
    this.$("header select").onchange = () => this.list();
    this.$("#menu").onclick = () => this.dispatchEvent(new CustomEvent("hass-toggle-menu",{bubbles:true,composed:true}));
    this.$("#live").onclick = () => this.float();
    this.$("#mini").onclick = e => e.target.textContent = this.toggleAttribute("mini") ? "🎨 Bearbeiten" : "Einklappen";
    this.$("#close").onclick = () => {
      if (this.busy || (this.count && !confirm("Entwurf verwerfen und Vorschau beenden?"))) return;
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
      if (!panels.length) this.$("#dashboard").add(new Option("Übersicht","lovelace"));
    }
    this.$("#load").onclick = () => {
      if (!this.count || confirm("Ungespeicherte Änderungen verwerfen?")) this.request();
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
      this.$("#save").textContent = "Speichern";
      this.$("h2").textContent = this.active && this.active !== "default" ? this.active : "Standarddesign";
      this.$("header select").value = this.ha.themes?.darkMode ? "dark" : "light";
      this.$("details").open = false;
      this.$("main").replaceChildren();
      for (const node of this.shadowRoot.querySelectorAll("header select,#sample,main,fieldset > details")) node.hidden = true;
    }
    this.$("#live").disabled = true;
    this.$("fieldset").disabled = true;
    const out = this.$("output");
    out.textContent = save ? "Speichere …" : "Lade …";
    try {
      if (this.panel && (!this.active || this.active==="default")) throw Error("Das Standarddesign ist nicht bearbeitbar. Wähle oben ein installiertes Theme.");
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
          this.$("details").open = d.open;
        } else result.warning = "Datei geändert. Aktuelle Version geladen.";
      }
      for (const node of this.shadowRoot.querySelectorAll("header select,#sample,main,fieldset > details")) node.hidden = false;
      this.$("h2").textContent = result.name;
      this.list();
      out.textContent = result.warning || (save ? "Gespeichert · Neuladen angefordert" : "");
    } catch (error) {
      out.textContent = error.message || String(error);
    } finally {
      this.busy = false;
      this.$("fieldset").disabled = false;
      if (this.panel && this.active !== this.ha.themes?.theme) this.hass = this.ha;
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
    this.$("#save").textContent = this.count ? "Speichern ("+this.count+")" : "Speichern";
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
      ["Hauptfarbe","primary-color"],
      ["Hintergrund","primary-background-color"],
      ["Karten",this.field("ha-card-background") ? "ha-card-background" : "card-background-color",true],
      ["Kopfzeile","app-header-background-color",true],
      ["Text","primary-text-color"],
      ["Nebentext","secondary-text-color"],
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
      scope.textContent = {global:"Hell und Dunkel",light:"Hell",dark:"Dunkel"}[id.split("/")[0]];
      title.append(scope);
      picker.setAttribute("aria-label",label);
      undo.setAttribute("aria-label",label+" zurücksetzen");
      const tones = key === "primary-color" ? this.paletteFields(id) : [];
      if (tones.length) {
        const generate = document.createElement("button");
        generate.className = "tones";
        generate.title = "Abstufungen aus der aktuellen Hauptfarbe neu berechnen";
        generate.innerHTML = 'Abstufungen erzeugen<span aria-hidden="true"></span>';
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
        const caption = card ? 'Transparenz' : 'Deckkraft';
        row.innerHTML = caption+' <input type="range" min="0" max="100"><span></span>';
        slider = row.querySelector("input");
        slider.setAttribute("aria-label",caption+" "+label);
        section.append(row);
      }
      const blurId = card && this.field("ha-card-backdrop-filter");
      const original = blurId && this.data.values[blurId].trim();
      const match = original && original.match(/^blur\((\d+(?:\.\d+)?)px\)$/i);
      let blur;
      if (original === "none" || match) {
        const row = document.createElement("div");
        row.className = "opacity";
        row.innerHTML = 'Unschärfe <input type="range" min="0" aria-label="Unschärfe hinter Karten"><span></span>';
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
          ["app-header-backdrop-filter","Kopfzeile"],
          ["ha-dialog-surface-backdrop-filter","Dialoge"]
        ].filter(([name])=>this.data.values[this.field(name)]?.includes("--ha-card-backdrop-filter"));
        const note = document.createElement("small");
        note.textContent = "Unschärfe" + (blurId.startsWith("global/") ? " für Hell und Dunkel" : "") +
          (linked.length ? " · auch für "+linked.map(entry=>entry[1]).join(" und ") : "");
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
    if (!main.childElementCount) main.textContent = "Dieses Theme enthält keine unterstützten Farben.";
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
      if (this.panel && this.active !== this.ha.themes?.theme) this.hass = this.ha;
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
      if (this.panel && this.active !== this.ha.themes?.theme) this.hass = this.ha;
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
