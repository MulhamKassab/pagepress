'use strict';

// Google Analytics 4, on this website only and never in the extension. Empty means off: nothing loads and no
// banner shows. To switch it on, put the "G-..." ID here, then follow "Google Analytics" in AGENTS.md.
const GA_MEASUREMENT_ID = '';

if (/^G-[A-Z0-9]+$/.test(GA_MEASUREMENT_ID)) {
  for (const note of document.querySelectorAll('[data-ga-only]')) note.hidden = false;
  const consent = document.createElement('script');
  consent.src = '/consent.js?v=5c4778a6de';
  consent.dataset.id = GA_MEASUREMENT_ID;
  document.head.append(consent);
}

const copyButton = document.querySelector('[data-testid="copy-extensions"]');
const copyStatus = document.querySelector('[data-testid="copy-status"]');
if (copyButton && copyStatus) {
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('chrome://extensions');
      copyStatus.textContent = 'Copied. Paste it into Chrome’s address bar.';
    } catch {
      copyStatus.textContent = 'Select and copy chrome://extensions, then paste it into Chrome’s address bar.';
    }
  });
}

// Chrome extensions do not run on phones or tablets: tell mobile visitors.
const isMobile = navigator.userAgentData?.mobile === true || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
if (isMobile) for (const note of document.querySelectorAll('[data-testid="mobile-note"]')) note.hidden = false;

// Show which version the manual developer ZIP contains, once its note is opened.
const zipVersion = document.querySelector('[data-testid="zip-version"]');
if (zipVersion) {
  zipVersion.closest('details').addEventListener('toggle', () => fetch('/downloads/release.json').then(response => (response.ok ? response.json() : null)).then(release => {
    if (release?.version) zipVersion.textContent = release.version;
  }).catch(() => {}), { once: true });
}

