const {chromium}=require("playwright");
const assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL,headless:true});
 try {
 const page=await browser.newPage();
 page.setDefaultTimeout(4000);
 page.on("pageerror",e=>console.error(e));
 await page.route("http://localhost/**",r=>r.fulfill({contentType:"text/html",body:"<home-assistant></home-assistant>"}));
 await page.goto("http://localhost/theme-manager");
 await page.addScriptTag({path:"custom_components/theme_manager/theme-manager.js"});
 await page.evaluate(data=>{
   const el=document.createElement("theme-manager-panel");
   const images=[{id:"old",name:"Berge.jpg"}];
   el.hass={fetchWithAuth:async (url,{method,body})=>{
     if(url!=="/api/image/upload" || method!=="POST" || !(body instanceof FormData)) throw Error();
     const file=body.get("file");
     if(file.name==="bad.png")return {ok:false};
     const item={id:"new",name:file.name};
     images.push(item);
     return Response.json(item);
   },themes:{theme:"Example",darkMode:true},callWS:async msg=>{
     if(msg.type==="theme_manager/image_usage"){
       if(window.failUsage) throw Error();
       return {old:window.free ? [] : ["Dashboard Küche","Benutzerprofil Max"],new:[]};
     }
     if(msg.type==="image/list") return structuredClone(images);
     if(msg.type==="theme_manager/delete_image"){
       if(msg.image_id!=="old" || window.failDelete) throw Error();
       if(window.used) return {used_by:["Dashboard Küche","Personenprofil"]};
       images.splice(images.findIndex(i=>i.id===msg.image_id),1);
       return {used_by:[]};
     }
     if(msg.theme!=="Example")throw Error("wrong theme");
     window.last=msg;
     return structuredClone(data);
   }};
   document.querySelector("home-assistant").hass=el.hass;
   document.body.append(el);
   window.addEventListener("location-changed",()=>el.remove());
 },JSON.parse(require("node:child_process").execFileSync(process.env.PYTHON || "python",
   ["-c","import sys,json;sys.path.insert(0,'custom_components/theme_manager');from editor import edit;print(json.dumps(edit('tests','example.yaml')))"],{encoding:"utf8"})));
 await page.click("summary");
 await page.waitForSelector("#gallery .usage");
 assert.equal(await page.inputValue("#image"),"/local/dark.jpg");
 assert.match(await page.textContent("#gallery"),/Dashboard Küche\s+Benutzerprofil Max/);
 assert.ok(await page.isDisabled(".delete"));
 await page.evaluate(()=>window.failUsage=true);
 await page.click("#refresh");
 assert.match(await page.textContent("#gallery"),/Prüfung fehlgeschlagen/);
 assert.ok(await page.isDisabled(".delete"));
 await page.evaluate(()=>{window.free=true;window.failUsage=false});
 await page.click("#refresh");
 assert.match(await page.textContent("#gallery"),/Keine Treffer/);
 await page.click('#gallery button[title="Berge.jpg"]');
 assert.equal(await page.inputValue("#image"),"/api/image/serve/old/original");
 const buffer=Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=","base64");
 await page.setInputFiles("#file",{name:"bad.png",mimeType:"image/png",buffer});
 assert.match(await page.textContent("#status"),/fehlgeschlagen/);
 assert.equal(await page.inputValue("#image"),"/api/image/serve/old/original");
 await page.setInputFiles("#file",{name:"bild.png",mimeType:"image/png",buffer});
 await page.waitForSelector('#gallery button[title="bild.png"][aria-pressed=true]');
 assert.ok(await page.isDisabled('[aria-label="bild.png löschen"]'));
 assert.match(await page.textContent("#gallery"),/Entwurf · Dunkel/);
 const remove='[aria-label="Berge.jpg löschen"]';
 page.once("dialog", dialog=>dialog.dismiss());
 await page.click(remove);
 assert.equal(await page.locator(remove).count(),1);
 await page.evaluate(()=>window.used=true);
 page.once("dialog", dialog=>dialog.accept());
 await page.click(remove);
 assert.match(await page.textContent("#status"),/Dashboard Küche, Personenprofil/);
 assert.equal(await page.locator(remove).count(),1);
 await page.evaluate(()=>{window.used=false;window.failDelete=true});
 await page.click("#refresh");
 page.once("dialog", dialog=>dialog.accept());
 await page.click(remove);
 assert.match(await page.textContent("#status"),/fehlgeschlagen/);
 await page.evaluate(()=>window.failDelete=false);
 page.once("dialog", dialog=>dialog.accept());
 await page.click(remove);
 await page.click("#refresh");
 assert.equal(await page.locator(remove).count(),0);
 assert.equal(await page.inputValue("#image"),"/api/image/serve/new/original");
 await page.selectOption("header select","light");
 assert.match(await page.inputValue("#image"),/light.png/);
 await page.selectOption("header select","dark");
 assert.equal(await page.inputValue("#image"),"/api/image/serve/new/original");
 await page.fill("#image","/local/new.jpg");
 await page.locator("#image").press("Tab");
 await page.click("#live");
 await page.waitForFunction(()=>getComputedStyle(document.documentElement).getPropertyValue("--background-image").includes("new.jpg"));
 assert.equal(await page.inputValue("#image"),"/local/new.jpg");
 await page.click('#gallery button[title="bild.png"]');
 assert.match(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue("--background-image")),/serve\/new\/original/);
 await page.click("#clear");
 assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue("--background-image").trim()),"none");
 await page.click("#save");
 assert.deepEqual(await page.evaluate(()=>last.changes),{"dark/background-image":"none"});
 await page.click("#close");
 assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue("--background-image")),"");
 console.log("OK panel");
 } finally {await browser.close()}
})();
