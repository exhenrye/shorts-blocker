(() => {
  'use strict';

  const REMINDER_INTERVAL_MS = 15_000;
  const OVERLAY_ID = 'shorts-blocker-overlay';
  const SHAME_PHRASE = "I'm a dummy";

  let reminderInterval = null;
  let playBlocker = null;

  function isOnShorts() {
    return window.location.pathname.startsWith('/shorts');
  }

  function blockPlayback() {
    // Kill any existing blocker first
    unblockPlayback();

    // Pause everything now
    document.querySelectorAll('video').forEach((v) => v.pause());

    // Intercept any play attempts while overlay is showing
    playBlocker = (e) => {
      e.target.pause();
    };
    document.addEventListener('play', playBlocker, true);
  }

  function unblockPlayback() {
    if (playBlocker) {
      document.removeEventListener('play', playBlocker, true);
      playBlocker = null;
    }
  }

  function removeOverlay() {
    const existing = document.getElementById(OVERLAY_ID);
    if (existing) existing.remove();
    unblockPlayback();
  }

  function showOverlay() {
    removeOverlay();
    blockPlayback();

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

    const prompt = document.createElement('p');
    prompt.className = 'shorts-blocker-prompt';
    prompt.textContent = `Type "${SHAME_PHRASE}" to continue watching:`;

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'shorts-blocker-input';
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('spellcheck', 'false');

    const error = document.createElement('p');
    error.className = 'shorts-blocker-error';

    input.addEventListener('input', () => {
      const value = input.value.trim();
      if (value === SHAME_PHRASE) {
        overlay.remove();
      } else if (value.length >= SHAME_PHRASE.length) {
        error.textContent = 'Wrong. Try again.';
        input.value = '';
      } else {
        error.textContent = '';
      }
    });

    card.append(title, message, prompt, input, error);
    overlay.appendChild(card);
    document.body.appendChild(overlay);
    input.focus();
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
