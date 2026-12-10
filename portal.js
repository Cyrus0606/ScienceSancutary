// =========================================================================
// portal.js — ScienceSanctuary Unified Launcher & Local Progress Reader
// =========================================================================
(function () {
  'use strict';

  const PATHS_KEY = 'ss_portal_paths_v1';

  // Defaults point at the live GitHub Pages sites so the progress
  // snapshot can read localStorage from the same origin.
  const DEFAULT_PATHS = {
    phy: 'https://cyrus0606.github.io/phy_paradise/',
    chem: 'https://cyrus0606.github.io/chem_playground/'
  };

  function getSavedPaths() {
    try {
      const parsed = JSON.parse(localStorage.getItem(PATHS_KEY));
      if (parsed && typeof parsed === 'object') {
        return {
          phy: (parsed.phy || DEFAULT_PATHS.phy).trim(),
          chem: (parsed.chem || DEFAULT_PATHS.chem).trim()
        };
      }
    } catch (e) {}
    return { ...DEFAULT_PATHS };
  }

  function applyLinks() {
    const p = getSavedPaths();
    ['hero-phy-link', 'card-phy-link'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.href = p.phy;
    });
    ['hero-chem-link', 'card-chem-link'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.href = p.chem;
    });
  }

  // Sync theme with PhysicsParadise & ChemistryPlayground localStorage keys
  window.applyPortalTheme = function (theme) {
    const t = theme === 'dark' ? 'dark' : 'light';
    const r = document.documentElement;
    r.classList.remove('ss-light', 'ss-dark', 'dark');
    if (t === 'dark') r.classList.add('ss-dark', 'dark');
    else r.classList.add('ss-light');

    try {
      localStorage.setItem('ss_portal_theme_v1', t);
      localStorage.setItem('pp_phy_theme_v1', t);
    } catch (e) {}

    const btn = document.getElementById('ss-theme-toggle');
    if (btn) btn.textContent = t === 'light' ? '🌙' : '☀️';
  };

  window.togglePortalTheme = function () {
    const isDark = document.documentElement.classList.contains('ss-dark');
    window.applyPortalTheme(isDark ? 'light' : 'dark');
  };

  // Read local progress from PhysicsParadise & ChemistryPlayground if hosted on same origin
  function readAppStats(sessionKey, accountsKey, guestKey) {
    try {
      const user = localStorage.getItem(sessionKey);
      if (user) {
        const accs = JSON.parse(localStorage.getItem(accountsKey) || '{}');
        if (accs[user] && accs[user].data) {
          return { user, ...accs[user].data };
        }
      }
      const guest = JSON.parse(localStorage.getItem(guestKey) || '{}');
      return { user: 'Guest', ...guest };
    } catch (e) {
      return { user: 'Guest', score: 0, errors: [], bookmarks: [] };
    }
  }

  function renderProgressSnapshot() {
    const phy = readAppStats('pp_phy_session_v1', 'pp_phy_accounts_v1', 'pp_phy_guest_v1');
    const chem = readAppStats('cp_chem_session_v1', 'cp_chem_accounts_v1', 'cp_chem_guest_v1');

    const phyPts = Number(phy.score) || 0;
    const phyErr = Array.isArray(phy.errors) ? phy.errors.length : 0;
    const chemPts = Number(chem.score) || 0;
    const chemErr = Array.isArray(chem.errors) ? chem.errors.length : 0;

    const phyStatEl = document.getElementById('card-phy-stat');
    if (phyStatEl) phyStatEl.textContent = `${phyPts} pts · ${phyErr} error(s) logged`;

    const chemStatEl = document.getElementById('card-chem-stat');
    if (chemStatEl) chemStatEl.textContent = `${chemPts} pts · ${chemErr} error(s) logged`;

    const box = document.getElementById('ss-progress-card');
    if (!box) return;
    box.innerHTML = `
      <div class="flex items-center justify-between text-xs ss-muted">
        <span>Local Study Snapshot</span>
        <span class="font-mono text-[#2563eb] dark:text-[#60a5fa]">Synced on Device</span>
      </div>

      <div class="space-y-3">
        <div class="p-3.5 rounded-xl ss-card flex items-center justify-between gap-3">
          <div>
            <div class="text-xs ss-muted">PhysicsParadise (${phy.user})</div>
            <div class="text-base font-bold text-[#2563eb] dark:text-[#60a5fa] font-mono mt-0.5">${phyPts} pts</div>
          </div>
          <div class="text-right text-xs font-mono ss-subtext">
            <div>${phyErr} errors</div>
            <div>${Array.isArray(phy.bookmarks) ? phy.bookmarks.length : 0} saved</div>
          </div>
        </div>

        <div class="p-3.5 rounded-xl ss-card flex items-center justify-between gap-3">
          <div>
            <div class="text-xs ss-muted">ChemistryPlayground (${chem.user})</div>
            <div class="text-base font-bold text-[#059669] dark:text-[#34d399] font-mono mt-0.5">${chemPts} pts</div>
          </div>
          <div class="text-right text-xs font-mono ss-subtext">
            <div>${chemErr} errors</div>
            <div>${Array.isArray(chem.bookmarks) ? chem.bookmarks.length : 0} saved</div>
          </div>
        </div>
      </div>

      <p class="text-xs ss-muted leading-relaxed">
        Your progress is saved automatically on this device. Use <span class="font-mono">⚙️ Links</span> above if your courses live in a different folder.
      </p>
    `;
  }

  window.openPathSettingsModal = function () {
    const p = getSavedPaths();
    document.getElementById('inp-phy-url').value = p.phy;
    document.getElementById('inp-chem-url').value = p.chem;
    document.getElementById('path-save-msg').classList.add('hidden');
    document.getElementById('path-modal').classList.remove('hidden');
  };

  window.closePathSettingsModal = function () {
    document.getElementById('path-modal').classList.add('hidden');
  };

  window.saveCustomPaths = function () {
    const phy = document.getElementById('inp-phy-url').value.trim() || DEFAULT_PATHS.phy;
    const chem = document.getElementById('inp-chem-url').value.trim() || DEFAULT_PATHS.chem;
    localStorage.setItem(PATHS_KEY, JSON.stringify({ phy, chem }));
    applyLinks();
    const msg = document.getElementById('path-save-msg');
    msg.textContent = 'Workspace links updated.';
    msg.classList.remove('hidden');
  };

  window.resetDefaultPaths = function () {
    localStorage.removeItem(PATHS_KEY);
    applyLinks();
    document.getElementById('inp-phy-url').value = DEFAULT_PATHS.phy;
    document.getElementById('inp-chem-url').value = DEFAULT_PATHS.chem;
    const msg = document.getElementById('path-save-msg');
    msg.textContent = 'Reset to default URLs (phy_paradise & chem_playground on GitHub Pages).';
    msg.classList.remove('hidden');
  };

  function boot() {
    const isDark = document.documentElement.classList.contains('ss-dark');
    window.applyPortalTheme(isDark ? 'dark' : 'light');
    applyLinks();
    renderProgressSnapshot();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
