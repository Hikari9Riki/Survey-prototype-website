/* ============================================================================
 * RoadSense V3 — Admin Authentication Module (RoadQuest Edition)
 *
 * - Username + Password authentication (no Google Sign-In, no email login)
 * - Attempts server-side Netlify Function (/.netlify/functions/admin-login)
 * - Falls back to explicitly labeled Local Demo Mode ONLY when running locally
 *   without a backend and environment !== 'production'
 * - Protects admin-dashboard.html against unauthorized access
 * ============================================================================ */

(function (root) {
  'use strict';

  const Config = root.RoadSenseConfig;

  function getSession() {
    try {
      const raw = sessionStorage.getItem(Config.storageKeys.adminSession);
      if (!raw) return null;
      const session = JSON.parse(raw);
      if (!session || !session.username || !session.expiresAt) return null;
      if (Date.now() > session.expiresAt) {
        sessionStorage.removeItem(Config.storageKeys.adminSession);
        return null;
      }
      return session;
    } catch (_) {
      return null;
    }
  }

  function saveSession(session) {
    sessionStorage.setItem(Config.storageKeys.adminSession, JSON.stringify(session));
  }

  function logout() {
    sessionStorage.removeItem(Config.storageKeys.adminSession);
    window.location.href = 'admin-login.html';
  }

  function requireAuth() {
    const session = getSession();
    if (!session) {
      window.location.replace('admin-login.html');
      return null;
    }
    return session;
  }

  async function login(username, password) {
    const cleanUser = String(username || '').trim();
    const cleanPass = String(password || '');

    if (!cleanUser || !cleanPass) {
      throw new Error('Please enter both username and password.');
    }

    if (Config.persistenceMode !== 'local') {
      try {
        const res = await fetch(Config.apiBasePath + '/admin-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: cleanUser, password: cleanPass })
        });
        if (res.ok) {
          const data = await res.json();
          const session = {
            username: data.username || cleanUser,
            token: data.token,
            authMode: 'server-verified',
            expiresAt: data.expiresAt || (Date.now() + 8 * 3600 * 1000)
          };
          saveSession(session);
          return session;
        }
        if (res.status === 401 || res.status === 403) {
          const errBody = await res.json().catch(function () { return {}; });
          throw new Error(errBody.error || 'Invalid administrator username or password.');
        }
      } catch (err) {
        if (err && /Invalid administrator/i.test(err.message)) {
          throw err;
        }
        if (Config.environment === 'production' || Config.persistenceMode === 'api') {
          throw new Error('Unable to reach authentication server. Please verify backend deployment.');
        }
      }
    }

    if (Config.environment === 'production') {
      throw new Error('Local demo authentication is disabled in production.');
    }

    if (cleanUser === 'demo-admin' && cleanPass === 'demo-preview') {
      const session = {
        username: cleanUser,
        token: null,
        authMode: 'local-demo-only',
        expiresAt: Date.now() + 4 * 3600 * 1000
      };
      saveSession(session);
      return session;
    }

    throw new Error('Invalid username or password. For local preview, use demo-admin / demo-preview.');
  }

  root.RoadSenseAuth = {
    getSession: getSession,
    logout: logout,
    requireAuth: requireAuth,
    login: login
  };

  // Auto-bind login page when present
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-rq-icon]').forEach(function (el) {
      if (typeof getRQIcon === 'function') {
        const name = el.getAttribute('data-rq-icon');
        const cls = el.getAttribute('data-rq-cls') || 'icon';
        el.innerHTML = getRQIcon(name, cls);
      }
    });

    const form = document.getElementById('login-form');
    if (!form) return;

    if (getSession()) {
      window.location.replace('admin-dashboard.html');
      return;
    }

    const userInput = document.getElementById('login-username');
    const passInput = document.getElementById('login-password');
    const errorBox = document.getElementById('login-error');
    const submitBtn = document.getElementById('login-submit-btn');

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      errorBox.classList.add('hidden');
      errorBox.textContent = '';

      submitBtn.disabled = true;
      const origHtml = submitBtn.innerHTML;
      submitBtn.textContent = 'Verifying...';

      try {
        await login(userInput.value, passInput.value);
        window.location.href = 'admin-dashboard.html';
      } catch (err) {
        errorBox.textContent = err.message || 'Sign in failed.';
        errorBox.classList.remove('hidden');
        submitBtn.disabled = false;
        submitBtn.innerHTML = origHtml;
      }
    });
  });
})(typeof window !== 'undefined' ? window : globalThis);
