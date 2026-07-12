(() => {
  const TARGET_HANDLE = '@padho_with_pratyush';
  const TARGET_NAME = 'padho with pratyush';

  const oldStyle = document.getElementById('distraction-blue-style');
  if (oldStyle) oldStyle.remove();

  const style = document.createElement('style');
  style.id = 'distraction-blue-style';
  style.textContent = `
    .distraction-blue {
      position: relative;
      overflow: hidden;
      border-radius: 14px;
    }
    .distraction-blue img {
      filter: blur(20px) !important;
      transform: scale(1.1);
      border-radius: 14px;
    }
    .distraction-blue::after {
      content: "";
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(60, 60, 60, 0.92);
      pointer-events: none;
      z-index: 5;
      border-radius: 14px;
    }
    .distraction-hidden {
      display: none !important;
    }
  `;
  document.head.appendChild(style);

  const isTargetChannel = (card) => {
    const link = card.querySelector('a[href*="@"], ytd-channel-name a, #channel-name a');
    if (link) {
      const href = (link.getAttribute('href') || '').toLowerCase();
      const text = (link.textContent || '').trim().toLowerCase();
      if (href.includes(TARGET_HANDLE) || text === TARGET_NAME) return true;
    }
    return false;
  };

  const isShortsOrPlaylist = (card) => {
    // Shorts: link contains /shorts/
    if (card.querySelector('a[href*="/shorts/"]')) return true;

    // Shorts shelf container itself
    if (card.tagName === 'YTD-REEL-SHELF-RENDERER') return true;

    // Playlist / Mix cards
    const playlistTags = [
      'YTD-PLAYLIST-RENDERER',
      'YTD-RADIO-RENDERER',
      'YTD-COMPACT-PLAYLIST-RENDERER',
      'YTD-COMPACT-RADIO-RENDERER'
    ];
    if (playlistTags.includes(card.tagName)) return true;

    // Playlist thumbnail overlay badge text (e.g. "12 videos", "Mix", "Playlist")
    const badge = card.querySelector('.badge-shape-wiz__text, #video-badge, .yt-badge-shape__text');
    if (badge) {
      const t = badge.textContent.trim().toLowerCase();
      if (t.includes('playlist') || t.includes('mix') || /videos$/.test(t)) return true;
    }

    // Link to /playlist?
    if (card.querySelector('a[href*="/playlist?"]')) return true;

    return false;
  };

  const CARD_SELECTORS = [
    'ytd-rich-item-renderer',
    'ytd-video-renderer',
    'ytd-compact-video-renderer',
    'ytd-grid-video-renderer',
    'ytd-reel-shelf-renderer',
    'ytd-playlist-renderer',
    'ytd-radio-renderer',
    'ytd-compact-playlist-renderer',
    'ytd-compact-radio-renderer'
  ].join(',');

  const THUMB_SELECTOR = 'ytd-thumbnail, yt-image, #thumbnail';

  const processCards = () => {
    document.querySelectorAll(CARD_SELECTORS).forEach(card => {
      const isTarget = isTargetChannel(card);

      // Hide shorts/playlists entirely, UNLESS it's the target channel's own playlist
      if (isShortsOrPlaylist(card) && !isTarget) {
        card.classList.add('distraction-hidden');
        return;
      } else {
        card.classList.remove('distraction-hidden');
      }

      const thumb = card.querySelector(THUMB_SELECTOR) || card;
      if (isTarget) {
        thumb.classList.remove('distraction-blue');
      } else {
        thumb.classList.add('distraction-blue');
      }
    });
  };

  processCards();

  // Catch normal DOM changes (infinite scroll, new cards loading in)
  const observer = new MutationObserver(() => processCards());
  observer.observe(document.body, { childList: true, subtree: true });

  // YouTube is a single-page app — it fires these custom events on navigation
  // instead of a full page reload, so we need to listen for them directly.
  window.addEventListener('yt-navigate-finish', () => {
    setTimeout(processCards, 300);
    setTimeout(processCards, 1000);
  });
  document.addEventListener('yt-page-data-updated', () => processCards());

  // Fallback poll in case any event/mutation slips through
  const interval = setInterval(processCards, 1500);

  window.stopDistractionBlue = () => {
    observer.disconnect();
    clearInterval(interval);
    document.querySelectorAll('.distraction-blue').forEach(el => el.classList.remove('distraction-blue'));
    document.querySelectorAll('.distraction-hidden').forEach(el => el.classList.remove('distraction-hidden'));
    console.log('Distraction-blue mode stopped.');
  };

  console.log('Distraction-blue mode ON (extension). Run stopDistractionBlue() in console to undo.');
})();
