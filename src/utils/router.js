import { useState, useEffect, useCallback } from 'react';

const ROUTE_EVENT = 'tripsync:routechange';

function normalizePath(rawPath) {
  if (!rawPath) return '/';
  let cleaned = rawPath.startsWith('#') ? rawPath.slice(1) : rawPath;
  if (!cleaned.startsWith('/')) cleaned = `/${cleaned}`;
  if (cleaned.length > 1 && cleaned.endsWith('/')) {
    cleaned = cleaned.slice(0, -1);
  }
  return cleaned;
}

export function getCurrentPath() {
  if (typeof window === 'undefined') return '/';
  if (window.location.hash && window.location.hash.startsWith('#/')) {
    return normalizePath(window.location.hash);
  }
  const path = window.location.pathname || '/';
  // When opened via file:///.../index.html, treat filesystem path as '/'
  if (window.location.protocol === 'file:' || path.endsWith('.html')) {
    return '/';
  }
  return normalizePath(path);
}

export function parseRoute(pathInput = getCurrentPath()) {
  const path = normalizePath(pathInput);
  if (path === '/login') return { path, name: 'login', params: {} };
  if (path === '/signup') return { path, name: 'signup', params: {} };
  if (path === '/account') return { path, name: 'account', params: {} };
  if (path === '/admin') return { path, name: 'admin', params: {} };
  if (path === '/itineraries') return { path, name: 'itineraries', params: {} };
  if (path.startsWith('/stays/')) {
    const id = decodeURIComponent(path.slice('/stays/'.length));
    if (id) return { path, name: 'stay', params: { id } };
  }
  return { path: '/', name: 'home', params: {} };
}

export function navigateTo(targetPath, { replace = false } = {}) {
  if (typeof window === 'undefined') return;
  const nextPath = normalizePath(targetPath);
  const current = getCurrentPath();
  if (current === nextPath) return;

  if (window.location.protocol === 'file:') {
    const nextHash = `#${nextPath}`;
    if (replace) {
      window.location.replace(nextHash);
    } else {
      window.location.hash = nextHash;
    }
  } else {
    const method = replace ? 'replaceState' : 'pushState';
    window.history[method]({}, '', nextPath);
  }
  window.dispatchEvent(new Event(ROUTE_EVENT));
}

export function useClientRouter() {
  const [route, setRoute] = useState(() => parseRoute());

  useEffect(() => {
    const sync = () => setRoute(parseRoute());
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    window.addEventListener(ROUTE_EVENT, sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
      window.removeEventListener(ROUTE_EVENT, sync);
    };
  }, []);

  const navigate = useCallback((path, options) => {
    navigateTo(path, options);
  }, []);

  return { route, navigate };
}
