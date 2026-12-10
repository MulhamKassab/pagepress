'use strict';

// Google Analytics consent for this website. app.js loads this file only when GA_MEASUREMENT_ID is set.
// Nothing is requested from Google before Accept, or after Decline. Never use this in the extension.
(() => {
  const id = document.currentScript.dataset.id;
  const storageKey = 'webtopdf-analytics';
  const recall = () => { try { return localStorage.getItem(storageKey); } catch { return null; } };
  const remember = answer => { try { localStorage.setItem(storageKey, answer); } catch { /* storage is blocked: ask again next time */ } };
  let loaded = false;

  function startAnalytics() {
    window[`ga-disable-${id}`] = false;
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('js', new Date());
    // Cookies stay on this host only, and Google's advertising features stay off.
    gtag('config', id, { cookie_domain: 'none', allow_google_signals: false, allow_ad_personalization_signals: false });
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
    document.head.append(script);
  }

  function stopAnalytics() {
    window[`ga-disable-${id}`] = true;
    for (const cookie of document.cookie.split('; ')) {
      const name = cookie.split('=')[0];
      if (/^_ga(_|$)/.test(name)) document.cookie = `${name}=; Max-Age=0; path=/`;
    }
  }

  function ask(opener) {
    if (document.querySelector('.consent')) return;
    const banner = document.createElement('section');
    banner.className = 'consent';
    banner.tabIndex = -1;
    banner.setAttribute('aria-label', 'Analytics choice');
    banner.dataset.testid = 'consent';
    const text = document.createElement('p');
    text.textContent = 'May this website use Google Analytics to count visits? It sets cookies. The webTopdf extension collects nothing either way. ';
    const link = document.createElement('a');
    link.href = '/privacy#website';
    link.textContent = 'Privacy';
    text.append(link);
    const buttons = document.createElement('div');
    for (const [label, answer, act] of [['Decline', 'declined', stopAnalytics], ['Accept', 'accepted', startAnalytics]]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', () => {
        remember(answer);
        act();
        banner.remove();
        opener?.focus();
      });
      buttons.append(button);
    }
    banner.append(text, buttons);
    document.body.prepend(banner);
    if (opener) banner.focus();
  }

  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = '/consent.css?v=a26afd8ce7';
  const answer = recall();
  if (answer === 'accepted') startAnalytics();
  else if (answer !== 'declined') style.onload = style.onerror = () => ask();
  document.head.append(style);
  for (const button of document.querySelectorAll('[data-ga-change]')) button.addEventListener('click', () => ask(button));
})();
