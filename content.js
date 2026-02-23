(() => {
  'use strict';

  const REMINDER_INTERVAL_MS = 15_000;
  const OVERLAY_ID = 'shorts-blocker-overlay';

  let reminderInterval = null;

  function isOnShorts() {
    return window.location.pathname.startsWith('/shorts');
  }

  function removeOverlay() {
    const existing = document.getElementById(OVERLAY_ID);
    if (existing) existing.remove();
  }

  function showOverlay() {
    removeOverlay();

    const overlay = document.createElement('div');
    overlay.id = OVERLAY_ID;

    const card = document.createElement('div');
    card.className = 'shorts-blocker-card';

    const title = document.createElement('h1');
    title.className = 'shorts-blocker-title';
    title.textContent = 'Stop watching YouTube Shorts';

    const message = document.createElement('p');
    message.className = 'shorts-blocker-message';
    message.textContent = 'You opened Shorts again. Close the tab and do something better.';

    const dismiss = document.createElement('button');
    dismiss.className = 'shorts-blocker-dismiss';
    dismiss.textContent = 'I know, I know...';
    dismiss.addEventListener('click', () => overlay.remove());

    card.append(title, message, dismiss);
    overlay.appendChild(card);
    document.body.appendChild(overlay);
  }

  function startMonitoring() {
    if (reminderInterval) return;
    showOverlay();
    reminderInterval = setInterval(() => {
      if (isOnShorts()) {
        showOverlay();
      } else {
        stopMonitoring();
      }
    }, REMINDER_INTERVAL_MS);
  }

  function stopMonitoring() {
    if (reminderInterval) {
      clearInterval(reminderInterval);
      reminderInterval = null;
    }
    removeOverlay();
  }

  function checkUrl() {
    if (isOnShorts()) {
      startMonitoring();
    } else {
      stopMonitoring();
    }
  }

  // YouTube fires this custom event on SPA navigation
  document.addEventListener('yt-navigate-finish', checkUrl);

  // Fallback: watch for URL changes via MutationObserver
  let lastUrl = location.href;
  const observer = new MutationObserver(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      checkUrl();
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });

  // Check on initial load
  checkUrl();
})();
