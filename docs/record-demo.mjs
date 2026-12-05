// Records docs/demo.gif. Start the app with `docker compose up`, then run:
//   npm install --no-save playwright && npx playwright install chromium
//   node docs/record-demo.mjs /tmp/ftf-video
// and convert the .webm it writes with ffmpeg (see the command at the end of this file).
const out = process.argv[2];
const b = await chromium.launch();
const ctx = await b.newContext({
  viewport: { width: 1200, height: 750 },
  deviceScaleFactor: 1,
  geolocation: { latitude: 37.785, longitude: -122.395 },
  permissions: ["geolocation"],
  recordVideo: { dir: out, size: { width: 1200, height: 750 } },
});
// Draw a visible pointer, since recorded video has none.
await ctx.addInitScript(() => {
  addEventListener("DOMContentLoaded", () => {
    const d = document.createElement("div");
    d.style.cssText = "position:fixed;z-index:99999;width:18px;height:18px;border-radius:50%;background:rgba(20,20,20,.55);border:2px solid #fff;pointer-events:none;left:-40px;top:-40px;transform:translate(-50%,-50%);transition:transform .1s";
    document.body.appendChild(d);
    addEventListener("mousemove", (e) => { d.style.left = e.clientX + "px"; d.style.top = e.clientY + "px"; }, true);
    addEventListener("mousedown", () => (d.style.transform = "translate(-50%,-50%) scale(.7)"), true);
    addEventListener("mouseup", () => (d.style.transform = "translate(-50%,-50%)"), true);
    const p = JSON.parse(sessionStorage.getItem("ptr") || "null");
    if (p) { d.style.left = p[0] + "px"; d.style.top = p[1] + "px"; }
  });
});
const p = await ctx.newPage();
const moveTo = async (loc) => {
  const bb = await loc.boundingBox();
  const x = bb.x + bb.width / 2, y = bb.y + bb.height / 2;
  await p.mouse.move(x, y, { steps: 25 });
  await p.evaluate(([x, y]) => sessionStorage.setItem("ptr", JSON.stringify([x, y])), [x, y]);
  await p.waitForTimeout(300);
};
await p.goto("http://localhost:8000/");
await p.mouse.move(900, 600);
await p.waitForTimeout(1200);
const btn = p.locator("#location-button");
await moveTo(btn);
await btn.click();
await p.waitForURL(/location|lat|near/i, { timeout: 15000 }).catch(() => {});
await p.waitForLoadState("networkidle");
await p.waitForTimeout(2200);
const first = p.locator("a[href^='/details']").first();
await moveTo(first);
await first.click();
await p.waitForLoadState("networkidle");
await p.waitForTimeout(1500); const map = p.locator(".leaflet-container"); if (await map.count()) { const y = (await map.boundingBox()).y; if (y > 450) { await p.mouse.wheel(0, y - 200); } } await p.waitForTimeout(2800);

await ctx.close();
await b.close();

// ffmpeg -ss 0.6 -i /tmp/ftf-video/<file>.webm -vf "fps=12,scale=960:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle" -loop 0 docs/demo.gif
