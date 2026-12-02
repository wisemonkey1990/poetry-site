import { html, setHtml } from "../utils/html.js";
import { currentPath, onRouteChange } from "../router.js";
import { getCurrentUser } from "../services/auth.js";
import { currentTime, toggleNight } from "../utils/ambience.js";
let shellInitialized = false;

export function renderShell(content) {
  if (!shellInitialized) initializeShell();
  updateNav();
  updateMobileNav();
  const main = document.getElementById("mainContent");
  if (main) setHtml(main, html`<div class="container fade-in">${content}</div>`);
  window.scrollTo({ top: 0, behavior: "instant" });
  return content;
}

function initializeShell() {
  const app = document.getElementById("app");
  if (!app) return;
  shellInitialized = true;
  setHtml(app, html`
    <div class="app-shell">
      <a class="skip-link" href="#mainContent" data-skip>跳到正文</a>
      <header class="site-header">
        <div class="container header-inner">
          <a href="/" class="logo" data-nav="/">
            <span class="logo-seal" aria-hidden="true">诗</span>
            <span class="logo-copy"><span class="logo-text">诗三百</span><span class="logo-note">THE BOOK OF SONGS</span></span>
          </a>
          <nav class="site-nav" id="siteNav" aria-label="主导航"></nav>
          <button type="button" class="music-toggle" id="musicToggle" aria-label="播放背景音乐" aria-pressed="false" title="播放背景音乐">
            <span class="music-disc" aria-hidden="true"><i></i><i></i><i></i></span>
          </button>
          <button type="button" class="theme-toggle" id="themeToggle" aria-label="夜读模式" aria-pressed="false" title="昼夜切换"><span class="theme-glyph" aria-hidden="true"></span></button>
          <button class="menu-toggle" aria-label="展开菜单" aria-expanded="false" id="menuToggle">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
          </button>
        </div>
        <nav class="mobile-nav" id="mobileNav" aria-label="移动端导航"></nav>
      </header>
      <main class="site-main" id="mainContent" tabindex="-1"></main>
      <footer class="site-footer">
        <div class="container footer-inner">
          <div class="footer-verse"><p>诗三百，一言以蔽之，曰思无邪。</p><span class="footer-dot">·</span><p>西周初年至春秋中叶</p></div>
          <div class="footer-meta">
            <span>开发者 <a href="https://github.com/wisemonkey1990" target="_blank" rel="noopener noreferrer">wisemonkey1990</a></span>
            <span class="footer-divider" aria-hidden="true">/</span>
            <button type="button" class="footer-feedback" id="feedbackBtn" aria-haspopup="dialog">提意见</button>
            <span class="footer-divider" aria-hidden="true">/</span>
            <a class="footer-repo" href="https://github.com/wisemonkey1990/poetry-site" target="_blank" rel="noopener noreferrer">GitHub 项目地址 ↗</a>
          </div>
        </div>
      </footer>
      <nav class="tab-bar" id="tabBar" aria-label="快捷导航">
        <a href="/" data-nav="/" class="tab-link"><b aria-hidden="true">卷</b><span>首页</span></a>
        <a href="/browse" data-nav="/browse" class="tab-link"><b aria-hidden="true">篇</b><span>篇章</span></a>
        <a href="/search" data-nav="/search" class="tab-link"><b aria-hidden="true">寻</b><span>寻诗</span></a>
        <a href="/favorites" data-nav="/favorites" class="tab-link"><b aria-hidden="true">藏</b><span>藏诗</span></a>
        <button type="button" class="tab-link tab-night" id="tabNight" aria-pressed="false"><b aria-hidden="true">夜</b><span>夜读</span></button>
      </nav>
      <div id="toast" class="toast" role="status" aria-live="polite"></div>
    </div>`);
  document.getElementById("feedbackBtn")?.addEventListener("click", (event) => {
    import("./feedback-dialog.js").then((m) => m.openFeedbackDialog({ trigger: event.currentTarget }));
  });
  document.getElementById("menuToggle")?.addEventListener("click", toggleMobileMenu);
  const themeToggles = [document.getElementById("themeToggle"), document.getElementById("tabNight")];
  const syncTheme = () => themeToggles.forEach((button) => button?.setAttribute("aria-pressed", String(currentTime() === "night")));
  themeToggles.forEach((button) => button?.addEventListener("click", () => toggleNight()));
  window.addEventListener("shijing:ambience", syncTheme);
  syncTheme();
  onRouteChange(() => { closeMobileMenu(); highlightNav(); });
}

function toggleMobileMenu() {
  const nav = document.getElementById("mobileNav");
  const button = document.getElementById("menuToggle");
  const isOpen = nav?.classList.toggle("open") ?? false;
  button?.setAttribute("aria-expanded", String(isOpen));
}

function closeMobileMenu() {
  document.getElementById("mobileNav")?.classList.remove("open");
  document.getElementById("menuToggle")?.setAttribute("aria-expanded", "false");
}

export function updateNav() {
  const nav = document.getElementById("siteNav");
  if (nav) setHtml(nav, navMarkup());
  updateMobileNav();
  highlightNav();
}

function updateMobileNav() {
  const nav = document.getElementById("mobileNav");
  if (nav) setHtml(nav, navMarkup());
}

function navMarkup() {
  const user = getCurrentUser();
  const accountLink = user
    ? html`<a href="/profile" data-nav="/profile" class="nav-link">个人中心</a>`
    : html`<a href="/auth?mode=login" data-nav="/auth?mode=login" class="nav-link">登录</a><a href="/auth?mode=register" data-nav="/auth?mode=register" class="nav-link">注册</a>`;
  return html`<a href="/scroll" data-nav="/scroll" class="nav-link nav-scroll">长卷</a><a href="/browse" data-nav="/browse" class="nav-link">篇章</a><a href="/search" data-nav="/search" class="nav-link">寻诗</a>${user ? html`<a href="/favorites" data-nav="/favorites" class="nav-link nav-fav">藏诗</a>` : ""}${accountLink}`;
}

function highlightNav() {
  const path = currentPath();
  document.querySelectorAll("[data-nav]").forEach((link) => link.classList.toggle("active", path === link.dataset.nav || (link.dataset.nav !== "/" && path.startsWith(link.dataset.nav))));
}

export function setupShell() { if (!shellInitialized) initializeShell(); }
