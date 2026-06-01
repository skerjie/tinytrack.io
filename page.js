// TinyTrack Landing Page — logic, mockups, scroll animations, i18n
(function () {
'use strict';

function el(id) { return document.getElementById(id); }
function setText(id, t) { var e = el(id); if (e) e.textContent = t; }
function setHTML(id, h) { var e = el(id); if (e) e.innerHTML = h; }

// ── Languages ────────────────────────────────────────────────
var LANGUAGES = [
  { code:'en',      label:'English',  flag:'🇺🇸' },
  { code:'de',      label:'Deutsch',  flag:'🇩🇪' },
  { code:'es',      label:'Español',  flag:'🇪🇸' },
  { code:'fr',      label:'Français', flag:'🇫🇷' },
  { code:'ja',      label:'日本語',    flag:'🇯🇵' },
  { code:'ru',      label:'Русский',  flag:'🇷🇺' },
  { code:'zh-Hans', label:'中文',      flag:'🇨🇳' },
];

var currentLang = (JSON.parse(localStorage.getItem('tt-landing') || '{}').lang) || 'en';
var pricingPeriod = 'yearly';
var darkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
  darkMode = e.matches; updateIcons(); rebuildPhone();
});

// ── SVG helpers ──────────────────────────────────────────────
function checkSVG(color) {
  return '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2.5 7L5.5 10L11.5 4" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}

// ── Nav scroll ───────────────────────────────────────────────
window.addEventListener('scroll', function () {
  var nav = el('site-nav');
  if (window.scrollY > 20) nav.classList.add('scrolled'); else nav.classList.remove('scrolled');
}, { passive: true });

// ── Parallax orbs ────────────────────────────────────────────
if (!reduceMotion) {
  var orbs = document.querySelectorAll('[data-parallax]');
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    orbs.forEach(function (o) {
      var s = parseFloat(o.getAttribute('data-parallax'));
      o.style.translate = '0 ' + (y * s) + 'px';
    });
  }, { passive: true });
}

// ── Lang picker ──────────────────────────────────────────────
var langOpen = false;
el('lang-trigger').addEventListener('click', function (e) {
  e.stopPropagation(); langOpen = !langOpen;
  el('lang-dropdown').style.display = langOpen ? 'block' : 'none';
});
document.addEventListener('click', function () { langOpen = false; el('lang-dropdown').style.display = 'none'; });
el('lang-dropdown').addEventListener('click', function (e) { e.stopPropagation(); });

function buildLangDropdown() {
  var h = '';
  LANGUAGES.forEach(function (l) {
    h += '<div class="lang-option' + (l.code === currentLang ? ' active' : '') + '" data-code="' + l.code + '">'
      + '<span style="width:24px;text-align:center">' + l.flag + '</span><span>' + l.label + '</span>'
      + (l.code === currentLang ? '<span style="margin-left:auto">✓</span>' : '') + '</div>';
  });
  el('lang-dropdown').innerHTML = h;
  el('lang-dropdown').querySelectorAll('.lang-option').forEach(function (opt) {
    opt.addEventListener('click', function () { setLang(opt.getAttribute('data-code')); langOpen = false; el('lang-dropdown').style.display = 'none'; });
  });
}

function buildTweakLangs() {
  var h = '';
  LANGUAGES.forEach(function (l) {
    h += '<button class="tweak-lang-btn' + (l.code === currentLang ? ' active' : '') + '" data-code="' + l.code + '"><span>' + l.flag + '</span><span>' + l.label + '</span></button>';
  });
  el('tweaks-langs').innerHTML = h;
  el('tweaks-langs').querySelectorAll('.tweak-lang-btn').forEach(function (btn) {
    btn.addEventListener('click', function () { setLang(btn.getAttribute('data-code')); });
  });
}

function setLang(code) {
  currentLang = code;
  localStorage.setItem('tt-landing', JSON.stringify({ lang: code }));
  window.parent.postMessage({ type: '__edit_mode_set_keys', edits: { lang: code } }, '*');
  document.documentElement.lang = code === 'zh-Hans' ? 'zh' : code;
  var cur = LANGUAGES.find(function (l) { return l.code === code; }) || LANGUAGES[0];
  el('lang-flag').textContent = cur.flag; el('lang-label').textContent = cur.label;
  buildLangDropdown(); buildTweakLangs(); updateContent();
}

function updateIcons() {
  var src = darkMode ? 'assets/app-icon-dark.png' : 'assets/app-icon-light.png';
  el('nav-icon').src = src; el('footer-icon').src = src;
}

// ── App screenshots (real, per locale) ───────────────────────
function screenPath(lang, tab) { return 'assets/screens/' + lang + '/' + tab + '.png'; }
var HERO_SCREENSHOTS = {
  'en': screenPath('en','dashboard'), 'de': screenPath('de','dashboard'), 'es': screenPath('es','dashboard'),
  'fr': screenPath('fr','dashboard'), 'ja': screenPath('ja','dashboard'), 'ru': screenPath('ru','dashboard'),
  'zh-Hans': screenPath('zh-Hans','dashboard'),
};
// Wraps a full-screen app capture (already includes status bar + Dynamic Island) in a clean rounded bezel.
function framedShot(src) {
  return '<div style="position:relative;width:390px;height:844px;border-radius:48px;overflow:hidden;'
    + 'box-shadow:0 40px 80px rgba(0,0,0,.18),0 0 0 1px rgba(0,0,0,.12)">'
    + '<img src="' + src + '" alt="" style="width:100%;height:100%;object-fit:cover;display:block"/></div>';
}

function phoneHTML(dark) {
  var p = dark ? {
    bgPrimary:'#1C1A17', surfaceCard:'#2D2A28', textPrimary:'#F0EBE6', textSecondary:'#B8B0A8',
    accentPrimary:'#DE7A66', borderSubtle:'#47423D', warmStart:'#FFD9BF', warmEnd:'#D1C2E6',
    categoryFeeding:'#E8826E', categorySleep:'#8C87D1', categoryDiaper:'#A8C4A1',
  } : {
    bgPrimary:'#FFF5ED', surfaceCard:'#FFFBF7', textPrimary:'#2B2B2B', textSecondary:'#6B625B',
    accentPrimary:'#E8836E', borderSubtle:'#E5D8CC', warmStart:'#FFD9BF', warmEnd:'#D1C2E6',
    categoryFeeding:'#E8826E', categorySleep:'#8C87D1', categoryDiaper:'#A8C4A1',
  };
  var fr = '-apple-system-ui-rounded, ui-rounded, sans-serif';
  var colors = { feeding:p.categoryFeeding, sleep:p.categorySleep, diaper:p.categoryDiaper };
  function opIcon(type, color, size) {
    return '<div style="width:'+size+'px;height:'+size+'px;border-radius:'+Math.round(size*.35)+'px;background:'+color+'22;display:flex;align-items:center;justify-content:center;flex-shrink:0">'
      + '<img src="assets/icons/'+type+'-icon.svg" width="'+(size*.6)+'" height="'+(size*.6)+'" style="display:block"/></div>';
  }
  var timeline = [
    { type:'feeding', title:'Breastfeeding · Left', detail:'18 min', time:'9:42' },
    { type:'sleep',   title:'Nap',                  detail:'1h 12m', time:'8:10' },
    { type:'diaper',  title:'Diaper · Wet',         detail:'',       time:'7:30' },
  ];
  var tl = timeline.map(function (i) {
    return '<div style="display:flex;gap:12px;align-items:center">' + opIcon(i.type, colors[i.type], 36)
      + '<div style="flex:1"><div style="font-size:15px;font-weight:500;color:'+p.textPrimary+'">'+i.title+'</div>'
      + (i.detail ? '<div style="font-size:13px;color:'+p.textSecondary+'">'+i.detail+'</div>' : '')
      + '</div><div style="font-size:13px;color:'+p.textSecondary+'">'+i.time+'</div></div>';
  }).join('');

  return '<div style="width:390px;height:844px;border-radius:48px;overflow:hidden;position:relative;background:'+(dark?'#000':'#F2F2F7')+';box-shadow:'+(dark?'0 40px 80px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.1)':'0 40px 80px rgba(0,0,0,.18),0 0 0 1px rgba(0,0,0,.12)')+';font-family:-apple-system,system-ui,sans-serif">'
    + '<div style="position:absolute;top:11px;left:50%;transform:translateX(-50%);width:126px;height:37px;border-radius:24px;background:#000;z-index:50"></div>'
    + '<div style="position:absolute;top:0;left:0;right:0;z-index:40;display:flex;justify-content:space-between;padding:16px 28px 0;color:'+(dark?'#fff':'#000')+';font-size:15px;font-weight:590"><span>9:41</span><span style="font-size:13px;opacity:.8">●●●</span></div>'
    + '<div style="height:100%;background:'+p.bgPrimary+';padding-top:50px;display:flex;flex-direction:column">'
    + '<div style="flex:1;overflow:hidden"><div style="background:'+p.bgPrimary+'">'
    + '<div style="background:linear-gradient(180deg,'+p.bgPrimary+' 60%,transparent);padding:72px 16px 16px">'
    + '<div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">'
    + '<div style="width:48px;height:48px;border-radius:24px;background:linear-gradient(135deg,'+p.warmStart+','+p.warmEnd+');display:flex;align-items:center;justify-content:center">'
    + '<img src="assets/app-icon-light.png" width="40" height="40" style="border-radius:20px;object-fit:cover"/></div>'
    + '<div><div style="font-family:'+fr+';font-size:20px;font-weight:600;color:'+p.textPrimary+'">Good morning</div>'
    + '<div style="font-size:13px;color:'+p.textSecondary+'">Emma · 3 months old</div></div></div>'
    + '<div style="background:linear-gradient(135deg,rgba(255,217,191,.08),transparent),'+p.surfaceCard+';border-radius:20px;border:1px solid rgba(255,217,191,.45);padding:16px;box-shadow:0 0 24px 4px rgba(255,217,191,.18)">'
    + '<div style="display:flex;justify-content:space-around">'
    + ['feeding','sleep','diaper'].map(function (t) {
      return '<div style="display:flex;flex-direction:column;align-items:center;gap:8px;flex:1">' + opIcon(t, colors[t], 52)
        + '<span style="font-size:13px;font-weight:600;color:'+p.textPrimary+'">' + (t.charAt(0).toUpperCase()+t.slice(1)) + '</span></div>';
    }).join('') + '</div></div></div>'
    + '<div style="padding:0 16px;display:flex;flex-direction:column;gap:24px">'
    + '<div><div style="font-family:'+fr+';font-size:20px;font-weight:600;color:'+p.textPrimary+';margin-bottom:12px">Daily Summary</div>'
    + '<div style="display:flex;gap:10px">'
    + ['Sleep|6h 40m|'+p.categorySleep,'Feedings|5x|'+p.categoryFeeding,'Diapers|3|'+p.categoryDiaper].map(function (s) {
      var pr = s.split('|');
      return '<div style="flex:1;background:'+p.surfaceCard+';border-radius:16px;padding:12px 14px;border:0.5px solid '+p.borderSubtle+'">'
        + '<div style="font-size:9px;font-weight:600;color:'+pr[2]+';text-transform:uppercase;letter-spacing:.05em;margin-bottom:4px">'+pr[0]+'</div>'
        + '<div style="font-family:'+fr+';font-size:22px;font-weight:700;color:'+p.textPrimary+'">'+pr[1]+'</div></div>';
    }).join('') + '</div></div>'
    + '<div><div style="display:flex;align-items:center;margin-bottom:12px"><span style="font-family:'+fr+';font-size:20px;font-weight:600;color:'+p.textPrimary+';flex:1">Timeline</span>'
    + '<span style="font-size:12px;font-weight:600;color:'+p.categoryFeeding+';background:'+p.categoryFeeding+'18;padding:4px 12px;border-radius:9999px">Today</span></div>'
    + '<div style="background:'+p.surfaceCard+';border-radius:20px;border:1px solid rgba(255,217,191,.45);padding:12px 16px;box-shadow:0 4px 12px rgba(255,217,191,.10)">'
    + '<div style="display:flex;flex-direction:column;gap:12px">'+tl+'</div></div></div>'
    + '</div></div></div>'
    + '<div style="display:flex;background:'+p.surfaceCard+';border-top:0.5px solid '+p.borderSubtle+';padding-bottom:20px">'
    + ['Home','Tools','Settings'].map(function (lbl, i) {
      var a = i === 0;
      return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;padding:10px 0 4px;gap:4px">'
        + '<div style="width:6px;height:6px;border-radius:3px;background:'+(a?p.accentPrimary:p.textSecondary)+';opacity:'+(a?1:.4)+'"></div>'
        + '<span style="font-size:10px;font-weight:500;color:'+(a?p.accentPrimary:p.textSecondary)+'">'+lbl+'</span></div>';
    }).join('') + '</div></div>'
    + '<div style="position:absolute;bottom:0;left:0;right:0;z-index:60;height:34px;display:flex;justify-content:center;align-items:flex-end;padding-bottom:8px;pointer-events:none">'
    + '<div style="width:139px;height:5px;border-radius:100px;background:'+(dark?'rgba(255,255,255,.7)':'rgba(0,0,0,.25)')+'"></div></div></div>';
}

function rebuildPhone() {
  var shot = HERO_SCREENSHOTS[currentLang] || null;
  var inner = shot ? framedShot(shot) : phoneHTML(darkMode);
  if (el('phone-mockup-container')) el('phone-mockup-container').innerHTML = '<div style="transform:scale(.72);transform-origin:center top;width:390px;height:844px">' + inner + '</div>';
  if (el('mockup-phone-container')) el('mockup-phone-container').innerHTML = '<div style="transform:scale(.65);transform-origin:center top;width:390px;height:844px">' + inner + '</div>';
}

// ── Gallery (Dashboard / Tools / Settings, per locale) ───────
function buildGallery(t) {
  var tabs = [
    { key: 'dashboard', label: t.gallery_dashboard },
    { key: 'tools',     label: t.gallery_tools },
    { key: 'settings',  label: t.gallery_settings },
  ];
  var h = tabs.map(function (tab, i) {
    return '<div class="gallery-item reveal" data-stagger="' + i + '">'
      + '<div class="gallery-phone"><div style="transform:scale(.44);transform-origin:top left;width:390px;height:844px">'
      + framedShot(screenPath(currentLang, tab.key)) + '</div></div>'
      + '<div class="gallery-label">' + tab.label + '</div></div>';
  }).join('');
  setHTML('gallery-rail', h);
}

// ── Features ─────────────────────────────────────────────────
var FEAT = [
  { key:'feat1', src:'assets/icons/feeding-icon.svg', color:'#E8826E' },
  { key:'feat2', src:'assets/icons/sleep-icon.svg',   color:'#8C87D1' },
  { key:'feat3', src:'assets/icons/diaper-icon.svg',  color:'#A8C4A1' },
  { key:'feat4', color:'#F2BA73', svg:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>' },
  { key:'feat5', color:'#8CBFD9', svg:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>' },
  { key:'feat6', color:'#C799C7', svg:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 20.5 3.5 13.5a5 5 0 0 1 7-7l1 1 1-1a5 5 0 0 1 7 7"/><path d="m8.5 8.5 7 7"/></svg>' },
  { key:'feat7', color:'#E8836E', svg:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>' },
  { key:'feat8', color:'#A8C5A0', svg:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>' },
];

function buildFeatures(t) {
  var h = '';
  FEAT.forEach(function (f, i) {
    h += '<div class="feature-card reveal" data-stagger="' + (i % 4) + '">'
      + '<div class="feat-icon-wrap" style="background:' + f.color + '22">'
      + (f.src ? '<img src="' + f.src + '" width="28" height="28"/>' : '<span style="color:' + f.color + ';display:flex">' + f.svg + '</span>')
      + '</div><h3>' + (t[f.key + '_title'] || '') + '</h3><p>' + (t[f.key + '_desc'] || '') + '</p></div>';
  });
  setHTML('features-grid', h);
}

// ── Check list builder ───────────────────────────────────────
function buildCheckList(id, items) {
  var h = items.map(function (item) {
    return '<div class="check-row"><div class="check-badge">' + checkSVG('var(--tt-state-success)') + '</div>' + item + '</div>';
  }).join('');
  setHTML(id, h);
}

// ── Insights chart ───────────────────────────────────────────
function buildChart() {
  var heights = [55, 80, 62, 95, 70, 88, 60];
  var h = heights.map(function (v) { return '<div class="chart-bar" data-h="' + v + '" style="height:0%"></div>'; }).join('');
  setHTML('chart-bars', h);
}
function animateChart() {
  document.querySelectorAll('#chart-bars .chart-bar').forEach(function (b, i) {
    var pct = b.getAttribute('data-h') + '%';
    setTimeout(function () { b.style.height = pct; }, i * 90);
    // Watchdog: kill the height transition so a frozen compositor can't keep it stuck at 0
    setTimeout(function () { b.style.transition = 'none'; b.style.height = pct; }, i * 90 + 1150);
  });
}

// ── Ecosystem ────────────────────────────────────────────────
var ECO = [
  { key:'eco_watch', svg:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="3"/><path d="M9 6l.5-3h5l.5 3M9 18l.5 3h5l.5-3"/></svg>' },
  { key:'eco_widget', svg:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>' },
  { key:'eco_live', svg:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="10" rx="5"/><circle cx="7" cy="12" r="2"/></svg>' },
  { key:'eco_siri', svg:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z"/><path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v3"/></svg>' },
];
function buildEcosystem(t) {
  var h = '';
  ECO.forEach(function (e, i) {
    h += '<div class="eco-card reveal" data-stagger="' + i + '">'
      + '<div class="eco-icon" style="color:var(--tt-accent-primary)">' + e.svg + '</div>'
      + '<h3>' + t[e.key + '_title'] + '</h3><p>' + t[e.key + '_desc'] + '</p></div>';
  });
  setHTML('eco-grid', h);
}

// ── Privacy ──────────────────────────────────────────────────
var PRIV = [
  { key:'privacy_b1', svg:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>' },
  { key:'privacy_b2', svg:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="3"/><circle cx="12" cy="11" r="2.5"/><path d="M9.5 16.5c.7-1 1.5-1.5 2.5-1.5s1.8.5 2.5 1.5"/></svg>' },
  { key:'privacy_b3', svg:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>' },
  { key:'privacy_b4', svg:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>' },
];
function buildPrivacy(t) {
  var h = '';
  PRIV.forEach(function (pr, i) {
    h += '<div class="privacy-card reveal" data-stagger="' + i + '">'
      + '<div class="privacy-icon" style="color:var(--tt-accent-secondary)">' + pr.svg + '</div>'
      + '<h3>' + t[pr.key + '_title'] + '</h3><p>' + t[pr.key + '_desc'] + '</p></div>';
  });
  setHTML('privacy-grid', h);
}

// ── Family orbit ─────────────────────────────────────────────
function buildFamily(t) {
  var nodes = [
    { tag: t.family_tag1, color: '#E8826E' },
    { tag: t.family_tag2, color: '#8C87D1' },
    { tag: t.family_tag3, color: '#F2BA73' },
    { tag: t.family_tag4, color: '#A8C4A1' },
  ];
  var DUR = 60, n = nodes.length;
  var h = '<div class="family-ring"></div>'
    + '<div class="family-center"><img src="' + (darkMode ? 'assets/app-icon-dark.png' : 'assets/app-icon-light.png') + '" alt=""/></div>';
  nodes.forEach(function (nd, i) {
    // negative delay spreads the 4 nodes evenly (90° apart) around the orbit
    var delay = (-(DUR / n) * i).toFixed(2) + 's';
    h += '<div class="family-node" style="animation-delay:' + delay + '">'
      + '<div class="family-node-inner" style="animation-delay:' + delay + '">'
      + '<div class="family-avatar" style="background:' + nd.color + '">' + (nd.tag ? nd.tag.charAt(0) : '') + '</div>'
      + '<span>' + nd.tag + '</span></div></div>';
  });
  setHTML('family-orbit', h);
}

// ── Report visual ────────────────────────────────────────────
function buildReport() {
  var rows = [
    { c:'#E8826E', w:'70%' }, { c:'#8C87D1', w:'85%' }, { c:'#A8C4A1', w:'55%' }, { c:'#F2BA73', w:'78%' }, { c:'#8CBFD9', w:'62%' },
  ];
  var bars = rows.map(function (r) {
    return '<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">'
      + '<div style="width:8px;height:8px;border-radius:2px;background:' + r.c + ';flex-shrink:0"></div>'
      + '<div style="flex:1;height:8px;border-radius:4px;background:var(--tt-bg-secondary);overflow:hidden"><div style="height:100%;width:' + r.w + ';border-radius:4px;background:' + r.c + '"></div></div></div>';
  }).join('');
  var h = '<div style="width:300px;max-width:100%;background:var(--tt-surface-card);border:1px solid var(--tt-border-subtle);border-radius:22px;padding:26px;box-shadow:var(--tt-shadow-card)">'
    + '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:18px">'
    + '<div><div style="font-family:var(--tt-font-rounded);font-size:16px;font-weight:700;color:var(--tt-text-primary)">Emma · Summary</div>'
    + '<div style="font-size:12px;color:var(--tt-text-secondary)">Last 3 months · PDF</div></div>'
    + '<div style="width:34px;height:34px;border-radius:10px;background:color-mix(in srgb,var(--tt-state-error) 16%,transparent);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:var(--tt-state-error)">PDF</div></div>'
    + bars
    + '<div style="margin-top:16px;display:flex;gap:8px"><div style="flex:1;height:52px;border-radius:12px;background:linear-gradient(135deg,color-mix(in srgb,var(--tt-category-sleep) 22%,transparent),transparent);border:1px solid var(--tt-border-subtle)"></div>'
    + '<div style="flex:1;height:52px;border-radius:12px;background:linear-gradient(135deg,color-mix(in srgb,var(--tt-category-feeding) 22%,transparent),transparent);border:1px solid var(--tt-border-subtle)"></div></div></div>';
  setHTML('report-visual', '<div style="transform:rotate(-3deg)">' + h + '</div>');
}

// ── Pricing ──────────────────────────────────────────────────
window.setPricingPeriod = function (period) {
  pricingPeriod = period;
  el('btn-monthly').classList.toggle('active', period === 'monthly');
  el('btn-yearly').classList.toggle('active', period === 'yearly');
  buildPricing(TRANSLATIONS[currentLang] || TRANSLATIONS.en);
};

var THEME_COLORS = { 'Dark Pro':'#2D2A28', 'Lavender':'#8C87D1', 'Mint':'#6BBF7A', 'Sky':'#8CBFD9', 'OLED':'#000000' };

function buildPricing(t) {
  el('btn-monthly').textContent = t.pricing_monthly_period;
  el('btn-yearly').innerHTML = t.pricing_yearly_period + ' <span class="save-badge">' + t.pricing_save + '</span>';
  var price = pricingPeriod === 'yearly' ? t.pricing_yearly : t.pricing_monthly;
  var per = pricingPeriod === 'yearly' ? t.pricing_yearly_period : t.pricing_monthly_period;

  var freeFeats = (t.pricing_free_features || []).map(function (f) {
    return '<li class="feat-item"><span class="feat-check">' + checkSVG('var(--tt-state-success)') + '</span>' + f + '</li>';
  }).join('');
  var premFeats = (t.pricing_premium_features || []).map(function (f) {
    return '<li class="feat-item"><span class="feat-check accent">' + checkSVG('var(--tt-accent-primary)') + '</span>' + f + '</li>';
  }).join('');
  var themeChips = (t.pricing_themes || []).map(function (th) {
    var c = THEME_COLORS[th] || '#888';
    var txt = (th === 'OLED' || th === 'Dark Pro') ? '#fff' : '#2D1208';
    return '<span class="theme-chip" style="background:' + c + ';color:' + txt + '">' + th + '</span>';
  }).join('');

  var h = '<div class="pricing-card">'
    + '<div class="plan-name">' + t.pricing_free_title + '</div>'
    + '<div class="price-row"><span class="price-amount">' + t.pricing_free_price + '</span></div>'
    + '<div class="price-note">' + t.pricing_free_period + '</div><div class="price-divider"></div>'
    + '<ul class="feat-list">' + freeFeats + '</ul>'
    + '<a href="https://apps.apple.com/by/app/tinytrack-baby-care-tracker/id6758882424" target="_blank" rel="noopener" class="plan-cta secondary">' + t.pricing_free_cta + '</a></div>'
    + '<div class="pricing-card premium"><div class="pricing-badge">' + t.pricing_trial + '</div>'
    + '<div class="plan-name">' + t.pricing_premium_title + '</div>'
    + '<div class="price-row"><span class="price-amount">' + price + '</span><span class="price-period">' + per + '</span></div>'
    + '<div class="price-note">' + t.pricing_trial + '</div><div class="price-divider"></div>'
    + '<ul class="feat-list">' + premFeats + '</ul>'
    + '<div class="themes-row"><span class="themes-label">' + t.pricing_themes_label + '</span>' + themeChips + '</div>'
    + '<a href="https://apps.apple.com/by/app/tinytrack-baby-care-tracker/id6758882424" target="_blank" rel="noopener" class="plan-cta primary">' + t.pricing_cta + '</a>'
    + '<p class="plan-cta-sub">' + t.pricing_cta_sub + '</p></div>';
  setHTML('pricing-cards', h);
}

// ── Testimonials ─────────────────────────────────────────────
var AVATAR_COLORS = ['#E8826E', '#8C87D1', '#A8C4A1', '#F2BA73'];
function buildTestimonials(t) {
  var items = [
    { text:t.t1_text, author:t.t1_author, role:t.t1_role },
    { text:t.t2_text, author:t.t2_author, role:t.t2_role },
    { text:t.t3_text, author:t.t3_author, role:t.t3_role },
    { text:t.t4_text, author:t.t4_author, role:t.t4_role },
  ];
  var h = items.map(function (item, i) {
    return '<div class="testimonial-card reveal" data-stagger="' + (i % 2) + '"><div class="stars">★★★★★</div>'
      + '<p class="t-text">"' + item.text + '"</p>'
      + '<div class="t-author"><div class="avatar" style="background:' + AVATAR_COLORS[i] + '">' + item.author.charAt(0) + '</div>'
      + '<div><div class="author-name">' + item.author + '</div><div class="author-role">' + item.role + '</div></div></div></div>';
  }).join('');
  setHTML('testimonials-grid', h);
  observeReveals();
}

// ── Scroll reveal engine (capture-safe, fail-open) ───────────
function markIn(e, delay) {
  delay = delay || 0;
  e.style.transitionDelay = delay + 's';
  e.classList.add('in');
  e.style.opacity = '1';
  e.style.transform = e.classList.contains('reveal-scale') ? 'scale(1)' : 'none';
  // Per-element watchdog: if the transition is frozen (throttled compositor), the
  // displayed value can stick at the start state. Killing the transition after the
  // animation window forces the final state. No-op in normal browsers (already there).
  setTimeout(function () { e.style.transition = 'none'; e.style.opacity = '1'; e.style.transform = 'none'; }, delay * 1000 + 850);
}
function revealAll() {
  document.querySelectorAll('.reveal, .reveal-scale').forEach(function (e) {
    e.style.transition = 'none'; e.classList.add('in'); e.style.opacity = '1'; e.style.transform = 'none';
  });
}
function checkReveals() {
  if (reduceMotion) { revealAll(); return; }
  var vh = window.innerHeight || document.documentElement.clientHeight;
  document.querySelectorAll('.reveal:not(.in), .reveal-scale:not(.in)').forEach(function (e) {
    var r = e.getBoundingClientRect();
    if (r.top < vh * 0.94 && r.bottom > -40) {
      var d = parseInt(e.getAttribute('data-stagger') || '0', 10);
      markIn(e, d * 0.08);
    }
  });
}
function observeReveals() {
  checkReveals();
  requestAnimationFrame(checkReveals);
  setTimeout(checkReveals, 200);
  // Hard safety net: force every element to its visible final state (transition killed)
  setTimeout(revealAll, 2400);
}
window.addEventListener('scroll', checkReveals, { passive: true });
window.addEventListener('resize', checkReveals, { passive: true });
window.addEventListener('load', function () { checkReveals(); setTimeout(checkReveals, 60); });

// chart + counters (scroll-based, capture-safe)
var chartDone = false;
var countersDone = false;
function checkSpecials() {
  var vh = window.innerHeight || document.documentElement.clientHeight;
  if (!chartDone) {
    var cs = el('insights');
    if (cs) { var r = cs.getBoundingClientRect(); if (r.top < vh * 0.7 && r.bottom > 0) { chartDone = true; animateChart(); } }
  }
  if (!countersDone) {
    var nodes = document.querySelectorAll('[data-count]');
    if (nodes.length) {
      var first = nodes[0].getBoundingClientRect();
      if (first.top < vh * 0.85 && first.bottom > 0) {
        countersDone = true;
        nodes.forEach(function (node) {
          var target = parseInt(node.getAttribute('data-count'), 10);
          if (reduceMotion) { node.textContent = target; return; }
          var dur = 900, t0 = performance.now();
          function step(now) {
            var p = Math.min((now - t0) / dur, 1);
            node.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
            if (p < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
        });
      }
    }
  }
}
function setupSpecialObservers() {
  checkSpecials();
  window.addEventListener('scroll', checkSpecials, { passive: true });
  setTimeout(checkSpecials, 400);
}

// ── Main content update ──────────────────────────────────────
function updateContent() {
  var t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;

  setText('nl-features', t.nav_features); setText('nl-ecosystem', t.nav_ecosystem);
  setText('nl-privacy', t.nav_privacy); setText('nl-pricing', t.nav_pricing); setText('nav-dl-btn', t.nav_download);

  setText('hero-eyebrow-text', t.hero_eyebrow);
  el('hero-headline').textContent = t.hero_headline;
  setText('hero-sub', t.hero_sub);
  var dlSVG = '<svg width="18" height="20" viewBox="0 0 20 24" fill="currentColor"><path d="M16.44 12.78c-.03-3.22 2.63-4.78 2.75-4.85-1.5-2.19-3.83-2.49-4.66-2.53-1.98-.2-3.87 1.17-4.87 1.17-1 0-2.54-1.14-4.18-1.11-2.14.03-4.12 1.25-5.22 3.16-2.24 3.87-.57 9.6 1.6 12.74 1.07 1.54 2.34 3.27 4.01 3.2 1.61-.06 2.22-1.04 4.17-1.04 1.94 0 2.49 1.04 4.18 1.01 1.73-.03 2.83-1.56 3.89-3.1a14.3 14.3 0 001.77-3.6c-.04-.01-3.39-1.3-3.44-5.15zm-3.23-9.46a6.06 6.06 0 001.39-4.32 6.17 6.17 0 00-3.99 2.07A5.76 5.76 0 009.24 5.2a5.1 5.1 0 003.97-1.88z"/></svg>';
  el('hero-cta1').innerHTML = dlSVG + t.hero_cta_primary;
  setText('hero-cta2', t.hero_cta_secondary);
  setText('hero-note', t.hero_free_note);

  setText('trust-modules', t.trust_modules); setText('trust-langs', t.trust_langs);
  setText('trust-watch', t.trust_watch); setText('trust-privacy', t.trust_privacy);

  setText('value-eyebrow', t.value_eyebrow);
  el('value-headline').textContent = t.value_headline;
  setText('value-body', t.value_body);
  setText('vs1v', t.value_stat1_value); setText('vs1l', t.value_stat1_label);
  setText('vs2v', t.value_stat2_value); setText('vs2l', t.value_stat2_label);
  setText('vs3v', t.value_stat3_value); setText('vs3l', t.value_stat3_label);

  setText('feat-eyebrow', t.features_eyebrow);
  el('feat-headline').textContent = t.features_headline;
  buildFeatures(t);

  setText('gallery-eyebrow', t.gallery_eyebrow);
  el('gallery-headline').textContent = t.gallery_headline;
  setText('gallery-desc', t.gallery_desc);
  buildGallery(t);

  setText('mockup-eyebrow', t.mockup_eyebrow);
  el('mockup-headline').textContent = t.mockup_headline;
  setText('mockup-desc', t.mockup_desc);
  setText('sp1v', t.pill_quicklog_val);
  setText('sp1', t.pill_quicklog);
  setText('sp2', t.pill_modules);
  setText('sp3', t.pill_langs);

  setText('insights-eyebrow', t.insights_eyebrow);
  el('insights-headline').textContent = t.insights_headline;
  setText('insights-desc', t.insights_desc);
  buildCheckList('insights-list', [t.insights_b1, t.insights_b2, t.insights_b3, t.insights_b4]);
  setText('insights-card-title', t.chart_title);
  if (t.chart_seg) { setText('seg-d', t.chart_seg[0]); setText('seg-w', t.chart_seg[1]); setText('seg-m', t.chart_seg[2]); }
  if (t.chart_days) setHTML('chart-labels', t.chart_days.map(function (d) { return '<span>' + d + '</span>'; }).join(''));

  setText('eco-eyebrow', t.eco_eyebrow);
  el('eco-headline').textContent = t.eco_headline;
  buildEcosystem(t);

  setText('privacy-eyebrow', t.privacy_eyebrow);
  el('privacy-headline').textContent = t.privacy_headline;
  setText('privacy-desc', t.privacy_desc);
  buildPrivacy(t);

  setText('family-eyebrow', t.family_eyebrow);
  el('family-headline').textContent = t.family_headline;
  setText('family-desc', t.family_desc);
  buildFamily(t);

  setText('reports-eyebrow', t.reports_eyebrow);
  el('reports-headline').textContent = t.reports_headline;
  setText('reports-desc', t.reports_desc);
  buildCheckList('reports-list', [t.reports_b1, t.reports_b2, t.reports_b3]);

  setText('pricing-eyebrow', t.pricing_eyebrow);
  el('pricing-headline').textContent = t.pricing_headline;
  buildPricing(t);

  setText('test-eyebrow', t.testimonials_eyebrow);
  el('test-headline').textContent = t.testimonials_headline;
  buildTestimonials(t);

  el('final-headline').textContent = t.final_headline;
  setText('final-sub', t.final_sub);
  setText('final-note', t.final_note);

  setText('footer-tagline', t.footer_tagline);
  setText('ft-product', t.footer_links_product); setText('ft-features', t.footer_features);
  setText('ft-pricing', t.footer_pricing); setText('ft-watch', t.footer_watch); setText('ft-widgets', t.footer_widgets);
  setText('ft-company', t.footer_links_company); setText('ft-privacy', t.footer_privacy);
  setText('ft-terms', t.footer_terms);
  setText('ft-get', t.footer_links_download); setText('ft-appstore', t.footer_app_store);
  setText('footer-copyright', t.footer_copyright);
  setText('fb-privacy', t.footer_privacy); setText('fb-terms', t.footer_terms);

  rebuildPhone();
  updateIcons();
  observeReveals();
}

// ── Tweaks bridge ────────────────────────────────────────────
el('tweaks-close').addEventListener('click', function () {
  el('tweaks-panel').classList.remove('open');
  window.parent.postMessage({ type: '__edit_mode_dismissed' }, '*');
});
window.addEventListener('message', function (e) {
  if (e.data && e.data.type === '__activate_edit_mode') el('tweaks-panel').classList.add('open');
  if (e.data && e.data.type === '__deactivate_edit_mode') el('tweaks-panel').classList.remove('open');
});
window.parent.postMessage({ type: '__edit_mode_available' }, '*');

// ── Init ─────────────────────────────────────────────────────
// Enable the hidden start-state for reveals ONLY now that JS is confirmed running.
if (!reduceMotion) document.documentElement.classList.add('js-anim');

var initLang = LANGUAGES.find(function (l) { return l.code === currentLang; }) || LANGUAGES[0];
el('lang-flag').textContent = initLang.flag;
el('lang-label').textContent = initLang.label;
document.documentElement.lang = currentLang === 'zh-Hans' ? 'zh' : currentLang;

buildLangDropdown();
buildTweakLangs();
buildChart();
buildReport();
rebuildPhone();
updateContent();
setupSpecialObservers();

})();
