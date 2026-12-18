// Strumenti AGF – desktop app.
// A window on the online dashboard: tools that the dashboard opens in a separate
// window (claude.ai, VG7, Arvea…) open as windows of this app, not in the browser.
const { app, BrowserWindow, shell } = require("electron");
const path = require("path");

const HOME = "https://antoniogarofalo-agf.github.io/strumenti-agf/";
const ICON = path.join(__dirname, "icon.png");
const UA_TAG = ` StrumentiAGF-Desktop/${app.getVersion()}`;

app.setAppUserModelId("it.agf.strumenti");
if (!app.requestSingleInstanceLock()) app.quit();

let main = null;

function prepare(wc) {
  wc.setUserAgent(wc.getUserAgent() + UA_TAG);
  wc.setWindowOpenHandler(({ url }) => {
    if (url === "about:blank" || /^https?:\/\//i.test(url)) {
      return {
        action: "allow",
        overrideBrowserWindowOptions: {
          width: 1280, height: 860, icon: ICON, autoHideMenuBar: true, backgroundColor: "#ffffff",
          webPreferences: { contextIsolation: true, sandbox: true }
        }
      };
    }
    if (/^mailto:|^tel:/i.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  wc.on("did-create-window", win => prepare(win.webContents));
}

function createMain() {
  main = new BrowserWindow({
    width: 1440, height: 920, minWidth: 900, minHeight: 600,
    title: "Strumenti AGF", icon: ICON, autoHideMenuBar: true, backgroundColor: "#f2f3f5",
    webPreferences: { contextIsolation: true, sandbox: true }
  });
  prepare(main.webContents);
  main.webContents.on("did-fail-load", (_e, code, _desc, _url, isMainFrame) => {
    if (isMainFrame && code !== -3) main.loadFile(path.join(__dirname, "offline.html"));
  });
  main.on("closed", () => { main = null; });
  main.loadURL(HOME);
}

app.on("second-instance", () => {
  if (!main) return createMain();
  if (main.isMinimized()) main.restore();
  main.focus();
});
app.whenReady().then(createMain);
app.on("activate", () => { if (!main) createMain(); });
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
