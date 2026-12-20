const { invoke } = window.__TAURI__.core;
const { listen } = window.__TAURI__.event;

document.documentElement.classList.add('is-android');

// Core Elements
const topbarTitleEl = document.getElementById('topbar-title');
const contentEl = document.getElementById('content-scroll');
const vkStatusDot = document.getElementById('vk-status-dot');
const ytStatusDot = document.getElementById('yt-status-dot');
const btnVkChip = document.getElementById('btn-vk-chip');
const btnYtChip = document.getElementById('btn-yt-chip');
const btnDownloadsChip = document.getElementById('btn-downloads-chip');
const dlChipLabel = document.getElementById('dl-chip-label');

// Mini Player Elements
const vkxMini = document.getElementById('vkx-mini');
const miniProgressFill = document.getElementById('mini-progress-fill');
const miniCoverImg = document.getElementById('mini-cover-img');
const miniCoverPh = document.getElementById('mini-cover-ph');
const miniTitleEl = document.getElementById('mini-title');
const miniArtistEl = document.getElementById('mini-artist');
const btnMiniLike = document.getElementById('btn-mini-like');
const btnMiniPlay = document.getElementById('btn-mini-play');
const miniIconPlay = document.getElementById('mini-icon-play');
const miniIconPause = document.getElementById('mini-icon-pause');

// Fullscreen Now Playing Elements
const vkxNp = document.getElementById('vkx-np');
const npStage = document.getElementById('np-stage');
const npCoverImg = document.getElementById('np-cover-img');
const npCoverPh = document.getElementById('np-cover-ph');
const npTonearm = document.getElementById('np-tonearm');
const npVinylDisc = document.getElementById('np-vinyl-disc');
const npVinylCover = document.getElementById('np-vinyl-cover');
const npVinylPh = document.getElementById('np-vinyl-ph');
const npTitleEl = document.getElementById('np-title');
const npArtistEl = document.getElementById('np-artist');
const npSourcePill = document.getElementById('np-source-pill');
const npBufferingPill = document.getElementById('np-buffering-pill');
const npSleepPill = document.getElementById('np-sleep-pill');

const btnPlay = document.getElementById('btn-play');
const iconPlay = document.getElementById('icon-play');
const iconPause = document.getElementById('icon-pause');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const btnShuffle = document.getElementById('btn-shuffle');
const btnRepeat = document.getElementById('btn-repeat');
const btnLike = document.getElementById('btn-like');
const btnNpAdd = document.getElementById('btn-np-add');
const btnNpLyrics = document.getElementById('btn-np-lyrics');
const btnNpOptions = document.getElementById('btn-np-options');
const seekSlider = document.getElementById('seek-slider');
const timeCurrentEl = document.getElementById('time-current');
const timeTotalEl = document.getElementById('time-total');

// Lyrics Elements
const lyricsBody = document.getElementById('lyrics-body');
const lyricsSourceBadge = document.getElementById('lyrics-source-badge');
const lyricsSyncControls = document.getElementById('lyrics-sync-controls');
const lyricsOffsetLabel = document.getElementById('lyrics-offset-label');
const btnLyricsAutoScroll = document.getElementById('btn-lyrics-autoscroll');

// Modals & Bottom Sheets
const sheetBackdrop = document.getElementById('sheet-backdrop');
const trackActionSheet = document.getElementById('track-action-sheet');
const npOptionsSheet = document.getElementById('np-options-sheet');
const optSpinVinyl = document.getElementById('opt-spin-vinyl');
const optNormalize = document.getElementById('opt-normalize');
const optCacheTracks = document.getElementById('opt-cache-tracks');

const eqModal = document.getElementById('eq-modal');
const eqPresetsEl = document.getElementById('eq-presets');
const eqSlidersEl = document.getElementById('eq-sliders');
const vkModal = document.getElementById('vk-modal');
const ytModal = document.getElementById('yt-modal');
const downloadsModal = document.getElementById('downloads-modal');
const dlModalSub = document.getElementById('dl-modal-sub');
const dlProgressBar = document.getElementById('dl-progress-bar');
const dlItemsList = document.getElementById('dl-items-list');

const EQ_FREQS = ['32', '64', '125', '250', '500', '1k', '2k', '4k', '8k', '16k'];
const EQ_PRESETS = [
  { id: 'flat', name: 'Flat', bands: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { id: 'spotify-bass', name: 'Bass Boost', bands: [6, 5, 4, 2, 0, 0, 0, 1, 2, 2] },
  { id: 'spotify-loud', name: 'Loudness', bands: [4, 3, 1, 0, -1, 0, 1, 3, 4, 4] },
  { id: 'apple-vocal', name: 'Вокал', bands: [-2, -1, 0, 2, 4, 5, 4, 3, 1, 0] },
  { id: 'apple-acoustic', name: 'Акустика', bands: [2, 2, 1, 0, 1, 2, 3, 3, 2, 1] },
  { id: 'yandex-rock', name: 'Рок', bands: [4, 3, 1, -1, -2, 0, 2, 4, 5, 5] },
  { id: 'yandex-rap', name: 'Хип-хоп', bands: [5, 5, 3, 1, -1, 0, 1, 2, 3, 3] },
  { id: 'yt-club', name: 'Клуб', bands: [5, 4, 2, 0, -1, 1, 3, 4, 4, 3] },
  { id: 'sc-lofi', name: 'Lo-Fi', bands: [3, 4, 2, 1, 0, -1, -2, -3, -4, -5] },
  { id: 'vk-dance', name: 'Танцы', bands: [4, 4, 2, 0, 0, 1, 3, 4, 4, 2] },
  { id: 'deep-bass', name: 'Deep Bass', bands: [8, 7, 5, 2, 0, -1, -1, 0, 1, 1] },
  { id: 'pop', name: 'Pop', bands: [-1, 1, 3, 4, 3, 0, -1, 1, 2, 3] },
  { id: 'jazz', name: 'Jazz', bands: [3, 2, 1, 2, -1, -1, 0, 2, 3, 4] },
  { id: 'metal', name: 'Metal', bands: [4, 3, 0, -2, -3, -1, 2, 4, 5, 4] },
  { id: 'speech', name: 'Подкаст', bands: [-4, -3, -1, 2, 4, 5, 4, 2, 0, -2] }
];

const THEMES = [
  { id: 'obsidian', name: 'AMOLED' },
  { id: 'cyber-deck', name: 'Полночь' },
  { id: 'retro', name: 'Изумруд' },
  { id: 'minimal-zen', name: 'Графит' }
];

const ACCENTS = [
  ['#4e8cff', 'Синий'],
  ['#ffcc26', 'Яндекс Золото'],
  ['#38bdf8', 'Циан'],
  ['#34d399', 'Изумруд'],
  ['#ff3b5c', 'Кримсон'],
  ['#f4f4f5', 'Платина']
];

const cachedTrackIds = new Set();
let currentView = 'home';
let activeRenderSeq = 0;
let searchQuery = '';
let searchFilter = 'all';
let homeCache = null;
let lastSearchResults = [];
let playerSnapshot = null;
let appConfig = null;
let isSeeking = false;
let lastRenderedTrackId = null;
let currentPlaylistBackFn = null;

// Lyrics state
let lyricsActive = false;
let currentLyricsTrackId = null;
let currentLyricsData = null;
let lastActiveLyricIdx = -1;
let lyricsAutoScroll = true;
let lyricsOffsetSec = 0;

// OTA state
let latestUpdateInfo = null;
let activeOtaBtn = null;

function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = String(msg || '');
  t.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.add('hidden'), 2600);
}

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}

function fmtTotalDuration(tracks) {
  const totalSec = (tracks || []).reduce((acc, t) => acc + (Number(t.duration) || 0), 0);
  const mins = Math.floor(totalSec / 60);
  const hrs = Math.floor(mins / 60);
  if (hrs > 0) return `${hrs} ч ${mins % 60} мин`;
  return `${mins} мин`;
}

function esc(str) {
  return String(str || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function hexToRgba(hex, alpha) {
  const clean = String(hex || '').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return `rgba(78, 140, 255, ${alpha})`;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function applyTheme(theme, accent) {
  const normalized = theme === 'liquid-glass' ? 'retro' : (theme || 'obsidian');
  const allowed = new Set(['obsidian', 'cyber-deck', 'retro', 'minimal-zen', 'minecraft', 'tf2']);
  const safeTheme = allowed.has(normalized) ? normalized : 'obsidian';
  document.documentElement.setAttribute('data-theme', safeTheme);

  const safeAccent = accent || '#4e8cff';
  const clean = String(safeAccent).replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const r = parseInt(full.slice(0, 2), 16) || 78;
  const g = parseInt(full.slice(2, 4), 16) || 140;
  const b = parseInt(full.slice(4, 6), 16) || 255;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  const root = document.documentElement.style;
  root.setProperty('--accent', safeAccent);
  root.setProperty('--accent-contrast', lum > 0.62 ? '#0b0d12' : '#ffffff');
  root.setProperty('--accent-soft', hexToRgba(safeAccent, 0.16));
  root.setProperty('--accent-tint', hexToRgba(safeAccent, 0.14));
}

function sampleShuffled(arr, count) {
  if (!arr || arr.length === 0) return [];
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return count ? copy.slice(0, count) : copy;
}

function setSliderFill(slider) {
  if (!slider) return;
  const min = Number(slider.min) || 0;
  const max = Number(slider.max) || 100;
  const val = Number(slider.value) || 0;
  const pct = max > min ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 0;
  slider.style.setProperty('--fill-pct', `${pct.toFixed(1)}%`);
  if (miniProgressFill) miniProgressFill.style.width = `${pct.toFixed(1)}%`;
}

function updateAuthChips(vkLoggedIn, ytLoggedIn) {
  if (typeof vkLoggedIn === 'boolean') {
    vkStatusDot?.classList.toggle('online', vkLoggedIn);
    btnVkChip?.classList.toggle('online', vkLoggedIn);
  }
  if (typeof ytLoggedIn === 'boolean') {
    ytStatusDot?.classList.toggle('online', ytLoggedIn);
    btnYtChip?.classList.toggle('online', ytLoggedIn);
  }
}

// Smoothly sync track cover images without flashing placeholder ♪ when switching tracks
function syncCoverImage(imgEl, phEl, coverUrl) {
  if (!imgEl || !phEl) return;
  if (coverUrl) {
    if (imgEl.getAttribute('src') !== coverUrl) {
      imgEl.src = coverUrl;
    }
    imgEl.classList.remove('hidden');
    phEl.classList.add('hidden');
  } else {
    imgEl.removeAttribute('src');
    imgEl.classList.add('hidden');
    phEl.classList.remove('hidden');
  }
}

function syncStageMode() {
  if (!vkxNp) return;
  const visual = appConfig?.deck_visual === 'vinyl' ? 'vinyl' : 'cover';
  const mode = lyricsActive ? 'lyrics' : visual;
  vkxNp.setAttribute('data-stage', mode);
  document.querySelectorAll('.np-mode-btn').forEach((btn) => {
    const isAct = btn.dataset.npMode === mode;
    btn.classList.toggle('active', isAct);
    btn.setAttribute('aria-selected', String(isAct));
  });
  btnNpLyrics?.classList.toggle('active', lyricsActive);
  btnNpLyrics?.setAttribute('aria-pressed', String(lyricsActive));
}

function toggleNowPlaying(forceState) {
  if (!vkxNp) return;
  const isOpen = vkxNp.classList.contains('open');
  const next = typeof forceState === 'boolean' ? forceState : !isOpen;
  if (next && !playerSnapshot?.current_track) {
    showToast('Сначала выберите трек');
    return;
  }
  vkxNp.style.transition = 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.28s';
  vkxNp.style.transform = '';
  vkxNp.classList.toggle('open', next);
  vkxNp.setAttribute('aria-hidden', String(!next));
  syncStageMode();
}

function syncActiveTrackRow() {
  const activeId = playerSnapshot?.current_track?.id ?? null;
  const isPlaying = Boolean(playerSnapshot?.is_playing);
  document.querySelectorAll('.vkx-track-row').forEach((row) => {
    const isActive = activeId !== null && row.dataset.trackId === String(activeId);
    row.classList.toggle('active', isActive);
    const wrap = row.querySelector('.vkx-track-cover-wrap');
    if (!wrap) return;
    let eq = wrap.querySelector('.vkx-cover-eq');
    if (isActive && isPlaying) {
      if (!eq) {
        eq = document.createElement('div');
        eq.className = 'vkx-cover-eq';
        eq.innerHTML = '<i></i><i></i><i></i>';
        wrap.appendChild(eq);
      }
    } else if (eq) {
      eq.remove();
    }
  });
}

function applySnapshot(snap) {
  if (!snap) return;
  playerSnapshot = snap;
  const track = snap.current_track;
  const hasTrack = Boolean(track);
  const playing = Boolean(snap.is_playing);
  const playingClean = playing && !snap.is_buffering;

  if (vkxMini) {
    vkxMini.classList.toggle('hidden', !hasTrack);
  }
  if (!hasTrack && vkxNp?.classList.contains('open')) {
    toggleNowPlaying(false);
  }

  iconPlay?.classList.toggle('hidden', playing);
  iconPause?.classList.toggle('hidden', !playing);
  miniIconPlay?.classList.toggle('hidden', playing);
  miniIconPause?.classList.toggle('hidden', !playing);
  btnPlay?.setAttribute('aria-pressed', String(playing));
  btnMiniPlay?.setAttribute('aria-pressed', String(playing));

  btnShuffle?.classList.toggle('active', Boolean(snap.shuffle));
  btnShuffle?.setAttribute('aria-pressed', String(Boolean(snap.shuffle)));
  const repActive = snap.repeat && snap.repeat !== 'off';
  btnRepeat?.classList.toggle('active', Boolean(repActive));
  btnRepeat?.setAttribute('aria-pressed', String(Boolean(repActive)));
  if (btnRepeat) {
    btnRepeat.title = snap.repeat === 'one' ? 'Повтор одного трека' : snap.repeat === 'all' ? 'Повтор списка' : 'Повтор выкл';
  }

  vkxNp?.classList.toggle('is-playing', playingClean);
  btnPlay?.classList.toggle('buffering', Boolean(snap.is_buffering));
  npBufferingPill?.classList.toggle('hidden', !snap.is_buffering);

  const shouldSpin = playingClean && appConfig?.spin_vinyl !== false;
  npVinylDisc?.classList.toggle('spinning', shouldSpin);
  npTonearm?.classList.toggle('engaged', playingClean);
  syncStageMode();

  if (!isSeeking) {
    const dur = snap.duration || track?.duration || 0;
    if (seekSlider) {
      seekSlider.max = dur > 0 ? dur : 100;
      seekSlider.value = snap.position || 0;
      setSliderFill(seekSlider);
    }
    if (timeCurrentEl) timeCurrentEl.textContent = fmtTime(snap.position);
    if (timeTotalEl) timeTotalEl.textContent = fmtTime(dur);
  }

  const sleepSec = Number(snap.sleep_remaining_sec || 0);
  if (npSleepPill) {
    if (sleepSec > 0) {
      npSleepPill.textContent = `Таймер сна: ${fmtTime(sleepSec)} (отменить)`;
      npSleepPill.classList.remove('hidden');
    } else {
      npSleepPill.classList.add('hidden');
    }
  }

  if (track) {
    if (track.id !== lastRenderedTrackId) {
      lastRenderedTrackId = track.id;
      if (npTitleEl) npTitleEl.textContent = track.title || '';
      if (npArtistEl) npArtistEl.textContent = track.artist || '';
      if (miniTitleEl) miniTitleEl.textContent = track.title || '';
      if (miniArtistEl) miniArtistEl.textContent = track.artist || '';

      if (npSourcePill) {
        npSourcePill.textContent = track.source === 'vk' ? 'VK' : 'YT';
        npSourcePill.className = `vkx-source-pill ${track.source === 'vk' ? 'vk' : 'yt'}`;
      }

      syncCoverImage(npCoverImg, npCoverPh, track.cover_url);
      syncCoverImage(miniCoverImg, miniCoverPh, track.cover_url);
      syncCoverImage(npVinylCover, npVinylPh, track.cover_url);

      invoke('check_cached_tracks', { tracks: [track] })
        .then((ids) => {
          if (Array.isArray(ids) && ids.includes(track.id)) cachedTrackIds.add(track.id);
          else cachedTrackIds.delete(track.id);
        })
        .catch(() => {});

      if (lyricsActive && track.id !== currentLyricsTrackId) {
        loadSmartLyrics(track);
      }
    }

    const liked = Boolean(track.liked);
    btnLike?.classList.toggle('liked', liked);
    btnLike?.setAttribute('aria-pressed', String(liked));
    btnMiniLike?.classList.toggle('liked', liked);
    btnMiniLike?.setAttribute('aria-pressed', String(liked));
  }

  syncActiveTrackRow();
}

// Track Rendering (Borderless rows)
function renderTrackList(tracks, options = {}) {
  if (!tracks || tracks.length === 0) {
    return `<p class="vkx-sub" style="padding:18px 2px;">Ничего не найдено</p>`;
  }
  const activeId = playerSnapshot?.current_track?.id;
  const isPlaying = Boolean(playerSnapshot?.is_playing);
  const isQueueView = Boolean(options.isQueue);
  const removeYtPlaylistId = options.removeYtPlaylistId || null;

  const rows = tracks
    .map((t, idx) => {
      const isActive = activeId !== null && t.id === activeId;
      const isCached = cachedTrackIds.has(t.id);
      const srcClass = t.source === 'vk' ? 'vk' : 'yt';
      const srcLabel = t.source === 'vk' ? 'VK' : 'YT';
      const coverHtml = t.cover_url
        ? `<img class="vkx-track-cover" src="${esc(t.cover_url)}" loading="lazy" alt="" />`
        : `<div class="vkx-track-ph">♪</div>`;
      const eqHtml = isActive && isPlaying ? `<div class="vkx-cover-eq"><i></i><i></i><i></i></div>` : '';
      const cachedBadge = isCached
        ? `<span class="vkx-track-cached" title="Сохранено оффлайн"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg></span>`
        : '';

      const rightBtn = isQueueView
        ? `<button type="button" class="vkx-track-more" data-remove-idx="${idx}" aria-label="Убрать из очереди">✕</button>`
        : removeYtPlaylistId
          ? `<button type="button" class="vkx-track-more" data-removeyt-idx="${idx}" data-ytpl-id="${esc(removeYtPlaylistId)}" aria-label="Удалить из плейлиста">✕</button>`
          : `<button type="button" class="vkx-track-more" data-more-idx="${idx}" aria-label="Действия с треком"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/></svg></button>`;

      return `
        <div class="vkx-track-row ${isActive ? 'active' : ''}" data-idx="${idx}" data-track-id="${esc(t.id)}">
          <div class="vkx-track-cover-wrap">
            ${coverHtml}
            ${eqHtml}
          </div>
          <div class="vkx-track-info">
            <div class="vkx-track-title">${esc(t.title)}</div>
            <div class="vkx-track-sub">
              <span class="vkx-track-artist">${esc(t.artist)}</span>
              <span class="vkx-src-tag ${srcClass}">${srcLabel}</span>
              ${cachedBadge}
            </div>
          </div>
          <span class="vkx-track-dur">${fmtTime(t.duration)}</span>
          ${rightBtn}
        </div>`;
    })
    .join('');

  return `<div class="vkx-track-list">${rows}</div>`;
}

function bindTrackClicks(container, tracks, playlistObj = null) {
  if (!container || !tracks) return;

  if (tracks.length > 0) {
    invoke('check_cached_tracks', { tracks: tracks.slice(0, 200) })
      .then((ids) => {
        if (!Array.isArray(ids)) return;
        ids.forEach((id) => cachedTrackIds.add(id));
        container.querySelectorAll('.vkx-track-row').forEach((row) => {
          const id = row.dataset.trackId;
          const has = cachedTrackIds.has(id);
          const sub = row.querySelector('.vkx-track-sub');
          if (!sub) return;
          const existing = sub.querySelector('.vkx-track-cached');
          if (has && !existing) {
            const span = document.createElement('span');
            span.className = 'vkx-track-cached';
            span.title = 'Сохранено оффлайн';
            span.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>';
            sub.appendChild(span);
          } else if (!has && existing) {
            existing.remove();
          }
        });
      })
      .catch(() => {});
  }

  container.querySelectorAll('.vkx-track-row').forEach((row) => {
    row.addEventListener('click', async (e) => {
      if (e.target.closest('button')) return;
      const idx = Number(row.dataset.idx);
      try {
        await invoke('play_queue', { tracks, startIndex: idx, playlist: playlistObj });
      } catch (err) {
        showToast('Ошибка запуска: ' + err);
      }
    });
  });

  container.querySelectorAll('[data-more-idx]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const track = tracks[Number(btn.dataset.moreIdx)];
      if (track) openTrackActionSheet(track);
    });
  });

  container.querySelectorAll('[data-remove-idx]').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const idx = Number(btn.dataset.removeIdx);
      try {
        await invoke('remove_from_queue', { index: idx });
        const snap = await invoke('get_snapshot').catch(() => null);
        if (snap) playerSnapshot = snap;
        if (currentView === 'queue') renderQueue();
      } catch (err) {
        showToast('Ошибка: ' + err);
      }
    });
  });

  container.querySelectorAll('[data-removeyt-idx]').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const idx = Number(btn.dataset.removeytIdx);
      const playlistId = btn.dataset.ytplId;
      const track = tracks[idx];
      if (!track || !playlistId) return;
      try {
        await invoke('remove_track_from_yt_playlist', { playlistId, track });
        tracks.splice(idx, 1);
        btn.closest('.vkx-track-row')?.remove();
        // Re-index remaining rows immediately so subsequent taps/deletes never hit the wrong track
        container.querySelectorAll('.vkx-track-row').forEach((row, newIdx) => {
          row.dataset.idx = String(newIdx);
          const rmBtn = row.querySelector('[data-removeyt-idx]');
          if (rmBtn) rmBtn.dataset.removeytIdx = String(newIdx);
        });
        showToast(`Удалено из плейлиста: ${track.title}`);
      } catch (err) {
        showToast('Ошибка удаления: ' + err);
      }
    });
  });
}

async function toggleTrackOfflineCache(track) {
  if (!track) return;
  if (cachedTrackIds.has(track.id)) {
    try {
      await invoke('uncache_track', { track });
      cachedTrackIds.delete(track.id);
      showToast(`Удалено из оффлайн-кэша: ${track.title}`);
    } catch (err) {
      showToast('Ошибка: ' + err);
    }
    return;
  }
  showToast(`Сохраняю в Opus: ${track.title}...`);
  try {
    await invoke('cache_track_now', { track });
    cachedTrackIds.add(track.id);
    showToast(`Сохранено оффлайн: ${track.title}`);
  } catch (err) {
    showToast('Ошибка кэширования: ' + err);
  }
}

const pendingLikeIds = new Set();

async function handleLikeOrSaveTrack(track) {
  if (!track || pendingLikeIds.has(track.id)) return;
  pendingLikeIds.add(track.id);
  try {
    if (track.source === 'vk') {
      try {
        const liked = await invoke('toggle_like', { track });
        track.liked = liked;
        if (playerSnapshot?.current_track?.id === track.id) {
          playerSnapshot.current_track.liked = liked;
          btnLike?.classList.toggle('liked', liked);
          btnLike?.setAttribute('aria-pressed', String(liked));
          btnMiniLike?.classList.toggle('liked', liked);
          btnMiniLike?.setAttribute('aria-pressed', String(liked));
        }
        showToast(liked ? 'Добавлено в Мою музыку VK' : 'Удалено из понравившихся VK');
      } catch (err) {
        showToast('Ошибка VK: ' + err);
      }
    } else {
      try {
        const res = await invoke('save_track_to_yt_playlist', { track });
        showToast(`Сохранено в «${res.playlist_title}»`);
      } catch (err) {
        showToast('Ошибка YT: ' + err);
      }
    }
  } finally {
    pendingLikeIds.delete(track.id);
  }
}

// Bottom Sheets
function closeSheets() {
  trackActionSheet?.classList.add('hidden');
  npOptionsSheet?.classList.add('hidden');
  sheetBackdrop?.classList.add('hidden');
  btnNpOptions?.setAttribute('aria-expanded', 'false');
}

function openTrackActionSheet(track) {
  if (!trackActionSheet || !track) return;
  closeSheets();
  const isCached = cachedTrackIds.has(track.id);
  const coverHtml = track.cover_url
    ? `<img src="${esc(track.cover_url)}" alt="" />`
    : `<div class="vkx-cover-ph" style="width:46px;height:46px;border-radius:10px;background:var(--surface-2);">♪</div>`;

  trackActionSheet.innerHTML = `
    <div class="vkx-sheet-handle"></div>
    <div class="vkx-sheet-head">
      ${coverHtml}
      <div style="min-width:0;flex:1;">
        <div style="font-size:15px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(track.title)}</div>
        <div class="vkx-sub" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(track.artist)}</div>
      </div>
      <span class="vkx-src-tag ${track.source === 'vk' ? 'vk' : 'yt'}">${track.source === 'vk' ? 'VK' : 'YT'}</span>
    </div>
    <button type="button" class="vkx-sheet-btn" data-act="next">Играть следующим</button>
    <button type="button" class="vkx-sheet-btn" data-act="enqueue">Добавить в конец очереди</button>
    <button type="button" class="vkx-sheet-btn" data-act="cache">${isCached ? 'Удалить из оффлайн-кэша' : 'Сохранить оффлайн (Opus)'}</button>
    <button type="button" class="vkx-sheet-btn" data-act="save-yt">Сохранить в плейлист YouTube</button>
    <button type="button" class="vkx-sheet-btn" data-act="save-vk">Добавить в Мою музыку VK</button>
    ${track.source === 'vk' ? `<button type="button" class="vkx-sheet-btn" data-act="like">${track.liked ? 'Убрать лайк в VK' : 'Нравится в VK'}</button>` : ''}
    <button type="button" class="vkx-btn-secondary" data-act="close" style="width:100%;margin-top:6px;">Закрыть</button>
  `;

  trackActionSheet.querySelector('[data-act="close"]')?.addEventListener('click', closeSheets);
  trackActionSheet.querySelector('[data-act="next"]')?.addEventListener('click', async () => {
    closeSheets();
    try {
      await invoke('enqueue_next', { track });
      showToast(`Будет играть следующим: ${track.title}`);
    } catch (err) {
      showToast('Ошибка: ' + err);
    }
  });
  trackActionSheet.querySelector('[data-act="enqueue"]')?.addEventListener('click', async () => {
    closeSheets();
    try {
      await invoke('enqueue_track', { track });
      showToast(`Добавлено в очередь: ${track.title}`);
    } catch (err) {
      showToast('Ошибка: ' + err);
    }
  });
  trackActionSheet.querySelector('[data-act="cache"]')?.addEventListener('click', async () => {
    closeSheets();
    await toggleTrackOfflineCache(track);
  });
  trackActionSheet.querySelector('[data-act="save-yt"]')?.addEventListener('click', async () => {
    closeSheets();
    try {
      const res = await invoke('save_track_to_yt_playlist', { track });
      showToast(`Сохранено в «${res.playlist_title}»: ${res.matched_title}`);
    } catch (err) {
      showToast('Ошибка: ' + err);
    }
  });
  trackActionSheet.querySelector('[data-act="save-vk"]')?.addEventListener('click', async () => {
    closeSheets();
    try {
      const addedTitle = await invoke('save_track_to_vk', { track });
      showToast(`Добавлено в Мою музыку VK: ${addedTitle}`);
    } catch (err) {
      showToast('Ошибка: ' + err);
    }
  });
  trackActionSheet.querySelector('[data-act="like"]')?.addEventListener('click', async () => {
    closeSheets();
    await handleLikeOrSaveTrack(track);
  });

  sheetBackdrop?.classList.remove('hidden');
  trackActionSheet.classList.remove('hidden');
}

async function openNpOptionsSheet() {
  closeSheets();
  if (!appConfig) appConfig = await invoke('get_config').catch(() => ({}));
  if (optSpinVinyl) optSpinVinyl.checked = appConfig?.spin_vinyl !== false;
  if (optNormalize) optNormalize.checked = Boolean(appConfig?.normalize_audio);
  if (optCacheTracks) optCacheTracks.checked = appConfig?.cache_tracks === true;

  const cacheBtn = document.getElementById('mob-opt-cache');
  const cur = playerSnapshot?.current_track;
  if (cacheBtn && cur) {
    cacheBtn.textContent = cachedTrackIds.has(cur.id)
      ? 'Удалить трек из оффлайн-кэша'
      : 'Сохранить трек оффлайн (Opus)';
  }

  sheetBackdrop?.classList.remove('hidden');
  npOptionsSheet?.classList.remove('hidden');
  btnNpOptions?.setAttribute('aria-expanded', 'true');
}

sheetBackdrop?.addEventListener('click', closeSheets);
document.getElementById('mob-opt-close')?.addEventListener('click', closeSheets);

// Navigation & View Routing
function updateTopbarTitle(view) {
  if (!topbarTitleEl) return;
  const titles = {
    home: 'ScoutDeck',
    search: 'Поиск',
    library: 'Музыка',
    playlists: 'Музыка',
    offline: 'Музыка',
    queue: 'Музыка',
    settings: 'Настройки'
  };
  topbarTitleEl.textContent = titles[view] || 'ScoutDeck';
}

function switchView(view) {
  if (vkxNp?.classList.contains('open')) toggleNowPlaying(false);
  closeSheets();
  currentPlaylistBackFn = null;
  currentView = view;
  document.body.dataset.view = view;
  updateTopbarTitle(view);

  const navKey = (view === 'playlists' || view === 'offline' || view === 'queue') ? 'library' : view;
  document.querySelectorAll('.vkx-nav-tab').forEach((btn) => {
    const active = btn.dataset.view === navKey;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  if (view === 'home') renderHome();
  else if (view === 'search') renderSearch(true);
  else if (view === 'library') renderLibrary();
  else if (view === 'playlists') renderPlaylists();
  else if (view === 'offline') renderOffline();
  else if (view === 'queue') renderQueue();
  else if (view === 'settings') renderSettings();

  if (contentEl) {
    contentEl.classList.remove('view-entering');
    void contentEl.offsetWidth;
    contentEl.classList.add('view-entering');
  }
}

document.querySelectorAll('.vkx-nav-tab').forEach((btn) => {
  btn.addEventListener('click', () => switchView(btn.dataset.view));
});

function musicSubtabsHtml(activeTab) {
  return `
    <div class="vkx-subtabs" role="tablist" aria-label="Подразделы музыки">
      <button type="button" class="vkx-seg-btn ${activeTab === 'library' ? 'active' : ''}" data-subtab="library">Треки</button>
      <button type="button" class="vkx-seg-btn ${activeTab === 'playlists' ? 'active' : ''}" data-subtab="playlists">Плейлисты</button>
      <button type="button" class="vkx-seg-btn ${activeTab === 'offline' ? 'active' : ''}" data-subtab="offline">Оффлайн</button>
      <button type="button" class="vkx-seg-btn ${activeTab === 'queue' ? 'active' : ''}" data-subtab="queue">Очередь</button>
    </div>
  `;
}

function sourceFilterHtml() {
  return `
    <div class="vkx-seg-control" id="view-source-filter" style="margin-bottom:12px;">
      <button type="button" class="vkx-seg-btn ${searchFilter === 'all' ? 'active' : ''}" data-source="all">Все</button>
      <button type="button" class="vkx-seg-btn ${searchFilter === 'vk' ? 'active' : ''}" data-source="vk">VK</button>
      <button type="button" class="vkx-seg-btn ${searchFilter === 'yt' ? 'active' : ''}" data-source="yt">YouTube</button>
    </div>
  `;
}

function bindMusicSubtabs() {
  contentEl.querySelectorAll('[data-subtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.subtab;
      if (target) switchView(target);
    });
  });
}

function bindSourceFilter(onChange) {
  contentEl.querySelectorAll('#view-source-filter [data-source]').forEach((btn) => {
    btn.addEventListener('click', () => {
      searchFilter = btn.dataset.source || 'all';
      onChange?.();
    });
  });
}

// Playlist Detail View
function renderPlaylistView(tracks, title, options = {}) {
  const {
    playlist = null,
    onBack = null,
    onRefresh = null,
    showFilter = true,
    allowCacheAll = true,
    subtitle = null,
    prefixHtml = '',
    showSourceFilter = false
  } = options;

  currentPlaylistBackFn = onBack || null;
  const pageSize = 150;
  let visibleLimit = pageSize;
  let filtered = tracks || [];

  contentEl.innerHTML = `
    ${prefixHtml}
    ${showSourceFilter ? sourceFilterHtml() : ''}
    <div class="vkx-pl-detail-head">
      <div class="vkx-pl-detail-top">
        ${onBack ? `<button id="pv-back-btn" type="button" class="vkx-icon-btn" aria-label="Назад"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg></button>` : ''}
        <div style="min-width:0;flex:1;">
          <h2 style="margin:0;font-size:20px;font-weight:800;letter-spacing:-0.015em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(title)}</h2>
          <p class="vkx-sub" id="pv-stats">${subtitle ? esc(subtitle) : `${tracks.length} треков · ${fmtTotalDuration(tracks)}`}</p>
        </div>
        ${onRefresh ? `<button id="pv-refresh-btn" type="button" class="vkx-icon-btn" aria-label="Обновить"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M17.65 6.35A7.958 7.958 0 0012 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0112 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/></svg></button>` : ''}
      </div>
      <div class="vkx-pl-detail-actions">
        <button id="pv-play-btn" type="button" class="vkx-btn-primary" style="flex:1;">▶ Слушать</button>
        <button id="pv-shuffle-btn" type="button" class="vkx-btn-secondary" aria-label="Слушать вперемешку" title="Вперемешку">🔀</button>
        ${allowCacheAll && tracks.length > 0 ? `<button id="pv-cache-all-btn" type="button" class="vkx-btn-secondary" aria-label="Сохранить оффлайн" title="Сохранить оффлайн">⬇</button>` : ''}
      </div>
    </div>
    ${showFilter && tracks.length > 8 ? `
      <div style="margin-bottom:10px;">
        <input id="pv-filter-input" class="vkx-input" type="text" placeholder="Поиск внутри списка..." />
      </div>
    ` : ''}
    <div id="pv-list-container"></div>
    <div id="pv-more-container" style="display:flex;justify-content:center;gap:8px;margin-top:12px;"></div>
  `;

  if (prefixHtml) bindMusicSubtabs();
  if (showSourceFilter) bindSourceFilter(() => renderLibrary());

  const listContainer = document.getElementById('pv-list-container');
  const moreContainer = document.getElementById('pv-more-container');
  const statsEl = document.getElementById('pv-stats');

  const renderSlice = () => {
    const slice = filtered.slice(0, visibleLimit);
    const isEditableYtPl = Boolean(
      playlist &&
      playlist.source === 'yt' &&
      !String(playlist.id || '').startsWith('RD') &&
      !String(playlist.id || '').startsWith('VLRD')
    );
    listContainer.innerHTML = renderTrackList(slice, {
      removeYtPlaylistId: isEditableYtPl ? playlist.id : null
    });
    bindTrackClicks(listContainer, slice, playlist);

    if (statsEl) {
      statsEl.textContent = filtered.length === tracks.length
        ? (subtitle || `${tracks.length} треков · ${fmtTotalDuration(tracks)}`)
        : `Найдено ${filtered.length} из ${tracks.length} · ${fmtTotalDuration(filtered)}`;
    }

    const remaining = filtered.length - slice.length;
    if (remaining > 0) {
      moreContainer.innerHTML = `
        <button id="pv-load-more" type="button" class="vkx-btn-secondary vkx-btn-sm">Показать ещё (${Math.min(remaining, pageSize)})</button>
        <button id="pv-load-all" type="button" class="vkx-btn-secondary vkx-btn-sm">Все (${remaining})</button>
      `;
      document.getElementById('pv-load-more')?.addEventListener('click', () => {
        visibleLimit += pageSize;
        renderSlice();
      });
      document.getElementById('pv-load-all')?.addEventListener('click', () => {
        visibleLimit = filtered.length;
        renderSlice();
      });
    } else {
      moreContainer.innerHTML = '';
    }
  };

  renderSlice();

  document.getElementById('pv-back-btn')?.addEventListener('click', () => {
    currentPlaylistBackFn = null;
    onBack?.();
  });
  document.getElementById('pv-refresh-btn')?.addEventListener('click', () => onRefresh?.());
  document.getElementById('pv-play-btn')?.addEventListener('click', async () => {
    if (filtered.length === 0) return;
    await invoke('play_queue', { tracks: filtered, startIndex: 0, playlist });
  });
  document.getElementById('pv-shuffle-btn')?.addEventListener('click', async () => {
    if (filtered.length === 0) return;
    await invoke('play_queue', { tracks: sampleShuffled(filtered), startIndex: 0, playlist });
    showToast(`Запущено вперемешку (${filtered.length})`);
  });

  document.getElementById('pv-cache-all-btn')?.addEventListener('click', async () => {
    try {
      const added = playlist
        ? await invoke('save_playlist_offline', { playlist, tracks: filtered })
        : await invoke('enqueue_downloads', { tracks: filtered });
      if (added === 0) {
        showToast(playlist ? 'Плейлист сохранён (треки уже оффлайн)' : 'Все треки уже в оффлайн-кэше');
      } else {
        showToast(`Добавлено в загрузки: ${added}`);
        openDownloadsModal();
      }
    } catch (err) {
      showToast('Ошибка: ' + err);
    }
  });

  const pvFilterKeys = tracks.map((t) => `${t.title || ''}\n${t.artist || ''}`.toLowerCase());
  let pvFilterTimer = null;
  document.getElementById('pv-filter-input')?.addEventListener('input', (e) => {
    const raw = e.target.value;
    if (pvFilterTimer) clearTimeout(pvFilterTimer);
    pvFilterTimer = setTimeout(() => {
      const q = raw.trim().toLowerCase();
      if (!q) {
        filtered = tracks;
      } else {
        const next = [];
        for (let i = 0; i < tracks.length; i++) {
          if (pvFilterKeys[i].includes(q)) next.push(tracks[i]);
        }
        filtered = next;
      }
      visibleLimit = pageSize;
      renderSlice();
    }, 160);
  });
}

// View 1: Home
async function renderHome(force = false) {
  const renderId = ++activeRenderSeq;
  contentEl.innerHTML = `<p class="vkx-sub" style="padding:14px 2px;">Загружаю обзор...</p>`;

  try {
    if (!homeCache || force) {
      homeCache = await invoke('get_home');
      if (renderId !== activeRenderSeq) return;
    }
  } catch (err) {
    if (renderId !== activeRenderSeq) return;
    contentEl.innerHTML = `<div class="vkx-card"><h3>Не удалось загрузить обзор</h3><p class="vkx-sub">${esc(err)}</p></div>`;
    return;
  }

  const [recentList, lastPlaylist, offlineTracks] = await Promise.all([
    invoke('get_recent').catch(() => []),
    invoke('get_last_playlist').catch(() => null),
    invoke('get_offline_tracks').catch(() => [])
  ]);
  if (renderId !== activeRenderSeq) return;
  updateAuthChips(homeCache.vk_logged_in, homeCache.yt_logged_in);

  const myPool = [...(homeCache.vk_my || []), ...(homeCache.yt_liked || [])];
  const mySample = sampleShuffled(myPool, 14);
  const vkRecs = (homeCache.vk_recs || []).slice(0, 14);
  const ytCharts = (homeCache.yt_charts || []).slice(0, 14);
  const ytJams = homeCache.yt_jams || [];

  const homeTracks = [];
  const seenIds = new Set();
  for (const list of [mySample, recentList, vkRecs, ytCharts]) {
    for (const t of list || []) {
      if (t && !seenIds.has(t.id)) {
        seenIds.add(t.id);
        homeTracks.push(t);
      }
      if (homeTracks.length >= 24) break;
    }
    if (homeTracks.length >= 24) break;
  }

  const onboardingHtml = (!homeCache.vk_logged_in && !homeCache.yt_logged_in)
    ? `
      <div class="vkx-onboarding-card">
        <div style="font-size:15px;font-weight:700;margin-bottom:4px;">Подключите свои сервисы</div>
        <p class="vkx-sub" style="margin-bottom:10px;">Войдите в VK Музыку и YouTube Music, чтобы слушать свои треки и рекомендации.</p>
        <div class="vkx-btn-wrap">
          <button id="home-vk-login" type="button" class="vkx-btn-primary vkx-btn-sm">Войти в VK</button>
          <button id="home-yt-login" type="button" class="vkx-btn-primary vkx-btn-yt vkx-btn-sm">Войти в YouTube</button>
        </div>
      </div>`
    : '';

  const mixCards = [
    ...(lastPlaylist ? [{ kind: 'last', title: lastPlaylist.title, cover: lastPlaylist.cover_url || recentList[0]?.cover_url || '' }] : []),
    { kind: 'offline', title: `Оффлайн (${offlineTracks.length})`, cover: offlineTracks[0]?.cover_url || '' },
    ...ytJams.slice(0, 8).map((pl, idx) => ({ kind: 'jam', idx, title: pl.title, cover: pl.cover_url || '' }))
  ];

  const mixesHtml = mixCards.length > 0
    ? `
      <div class="vkx-sec-head">
        <h2 class="vkx-sec-title">Миксы</h2>
        <button id="home-all-mixes" type="button" class="vkx-link-btn">Все</button>
      </div>
      <div class="vkx-mix-shelf">
        ${mixCards.map((c) => `
          <button type="button" class="vkx-mix-card" data-mix-kind="${c.kind}" ${c.kind === 'jam' ? `data-jam-idx="${c.idx}"` : ''}>
            ${c.cover ? `<img class="vkx-mix-cover" src="${esc(c.cover)}" loading="lazy" alt="" />` : `<div class="vkx-mix-ph">♫</div>`}
            <div class="vkx-mix-scrim"><div class="vkx-mix-title">${esc(c.title)}</div></div>
          </button>
        `).join('')}
      </div>`
    : '';

  contentEl.innerHTML = `
    ${onboardingHtml}
    <div class="vkx-wave-card">
      <div class="vkx-wave-text">
        <h2 class="vkx-wave-title">Моя волна VK + YT</h2>
        <p class="vkx-wave-sub">${lastPlaylist ? esc(lastPlaylist.title) : 'Персональный поток'}</p>
      </div>
      <button id="home-wave-play" type="button" class="vkx-wave-play" aria-label="Запустить Мою волну">
        <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>
      </button>
    </div>

    ${mixesHtml}

    <div class="vkx-sec-head">
      <h2 class="vkx-sec-title">Треки</h2>
      <button id="home-refresh-btn" type="button" class="vkx-icon-btn" aria-label="Обновить обзор">
        <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path fill="currentColor" d="M17.65 6.35A7.958 7.958 0 0012 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0112 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/></svg>
      </button>
    </div>
    <div id="home-tracks-wrap">${renderTrackList(homeTracks)}</div>
  `;

  document.getElementById('home-vk-login')?.addEventListener('click', openVkModal);
  document.getElementById('home-yt-login')?.addEventListener('click', openYtModal);
  document.getElementById('home-refresh-btn')?.addEventListener('click', () => renderHome(true));
  document.getElementById('home-all-mixes')?.addEventListener('click', () => switchView('playlists'));

  document.getElementById('home-wave-play')?.addEventListener('click', async () => {
    const vkPool = sampleShuffled([...(homeCache.vk_my || []), ...(homeCache.vk_recs || [])], 35);
    const ytPool = sampleShuffled([...(homeCache.yt_liked || []), ...(homeCache.yt_charts || [])], 35);
    const seen = new Set();
    const pool = [];
    const maxLen = Math.max(vkPool.length, ytPool.length);
    for (let i = 0; i < maxLen; i++) {
      for (const list of [vkPool, ytPool]) {
        const t = list[i];
        if (t && !seen.has(t.id)) {
          seen.add(t.id);
          pool.push(t);
        }
      }
    }
    const finalPool = pool.length > 0 ? pool : sampleShuffled(offlineTracks || []);
    if (finalPool.length === 0) {
      showToast('Нет треков для запуска волны');
      return;
    }
    await invoke('play_queue', { tracks: finalPool, startIndex: 0 });
    showToast(pool.length > 0 ? 'Моя волна VK + YT запущена' : 'Запущен оффлайн-микс');
  });

  contentEl.querySelectorAll('.vkx-mix-card').forEach((card) => {
    card.addEventListener('click', async () => {
      const kind = card.dataset.mixKind;
      if (kind === 'offline') {
        switchView('offline');
        return;
      }
      if (kind === 'last' && lastPlaylist) {
        const seq = ++activeRenderSeq;
        contentEl.innerHTML = `<p class="vkx-sub" style="padding:14px 2px;">Загружаю плейлист...</p>`;
        const tracks = await invoke('get_playlist_tracks_unified', { playlist: lastPlaylist }).catch(() => []);
        if (seq !== activeRenderSeq) return;
        renderPlaylistView(tracks, lastPlaylist.title, {
          playlist: lastPlaylist,
          onBack: () => renderHome()
        });
        return;
      }
      if (kind === 'jam') {
        const pl = ytJams[Number(card.dataset.jamIdx)];
        if (!pl) return;
        const seq = ++activeRenderSeq;
        contentEl.innerHTML = `<p class="vkx-sub" style="padding:14px 2px;">Загружаю микс...</p>`;
        try {
          const tracks = await invoke('get_playlist_tracks_unified', { playlist: pl });
          if (seq !== activeRenderSeq) return;
          renderPlaylistView(tracks, pl.title, {
            playlist: pl,
            onBack: () => renderHome()
          });
        } catch (err) {
          contentEl.innerHTML = `<div class="vkx-card"><h3>${esc(pl.title)}</h3><p class="vkx-sub">${esc(err)}</p></div>`;
        }
      }
    });
  });

  const tracksWrap = document.getElementById('home-tracks-wrap');
  if (tracksWrap) bindTrackClicks(tracksWrap, homeTracks);
}

// View 2: Search
function getSearchHistory() {
  try {
    const parsed = JSON.parse(localStorage.getItem('scoutdeck_search_history') || '[]');
    return Array.isArray(parsed) ? parsed.slice(0, 8) : [];
  } catch {
    return [];
  }
}

function pushSearchHistory(q) {
  const clean = (q || '').trim();
  if (!clean) return;
  const next = [clean, ...getSearchHistory().filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 8);
  try {
    localStorage.setItem('scoutdeck_search_history', JSON.stringify(next));
  } catch {}
}

async function renderSearch(autoFocus = false) {
  const renderId = ++activeRenderSeq;
  const q = searchQuery.trim();
  const hist = getSearchHistory();

  contentEl.innerHTML = `
    <div class="vkx-search-box">
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
      <input id="search-input" type="search" aria-label="Поиск треков" placeholder="Трек, артист VK и YouTube Music..." value="${esc(searchQuery)}" />
      ${q ? `<button id="btn-search-clear" type="button" class="vkx-icon-btn" style="min-width:36px;min-height:36px;" aria-label="Очистить поиск">✕</button>` : ''}
    </div>
    ${sourceFilterHtml()}
    <div id="search-results-area"></div>
  `;

  const inputEl = document.getElementById('search-input');
  const resultsEl = document.getElementById('search-results-area');

  if (autoFocus && !q) {
    setTimeout(() => inputEl?.focus(), 60);
  }

  bindSourceFilter(() => {
    if (searchQuery.trim()) renderSearch(false);
    else renderSearch(false);
  });

  document.getElementById('btn-search-clear')?.addEventListener('click', () => {
    searchQuery = '';
    lastSearchResults = [];
    renderSearch(true);
  });

  inputEl?.addEventListener('input', (e) => {
    searchQuery = e.target.value;
  });

  inputEl?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      searchQuery = inputEl.value;
      inputEl.blur();
      renderSearch(false);
    }
  });

  if (!q) {
    if (hist.length > 0) {
      resultsEl.innerHTML = `
        <div class="vkx-card">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
            <span style="font-size:13.5px;font-weight:700;">Недавние запросы</span>
            <button id="btn-clear-hist" type="button" class="vkx-btn-secondary vkx-btn-sm">Очистить</button>
          </div>
          <div class="vkx-btn-wrap">
            ${hist.map((item) => `<button type="button" class="vkx-chip-btn search-hist-chip" data-q="${esc(item)}">${esc(item)}</button>`).join('')}
          </div>
        </div>`;
      resultsEl.querySelectorAll('.search-hist-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          searchQuery = chip.dataset.q || '';
          renderSearch(false);
        });
      });
      document.getElementById('btn-clear-hist')?.addEventListener('click', () => {
        try { localStorage.removeItem('scoutdeck_search_history'); } catch {}
        renderSearch(false);
      });
    } else {
      resultsEl.innerHTML = `<p class="vkx-sub" style="padding:14px 2px;">Введите название трека или артиста и нажмите поиск.</p>`;
    }
    return;
  }

  pushSearchHistory(q);
  resultsEl.innerHTML = `<p class="vkx-sub" style="padding:14px 2px;">Ищу «${esc(q)}»...</p>`;
  try {
    lastSearchResults = await invoke('search_all', { query: q, source: searchFilter });
    if (renderId !== activeRenderSeq) return;
    resultsEl.innerHTML = renderTrackList(lastSearchResults);
    bindTrackClicks(resultsEl, lastSearchResults);
  } catch (err) {
    if (renderId !== activeRenderSeq) return;
    resultsEl.innerHTML = `<div class="vkx-card"><h3>Ошибка поиска</h3><p class="vkx-sub">${esc(err)}</p></div>`;
  }
}

// View 3A: Library Tracks
async function renderLibrary(force = false) {
  const renderId = ++activeRenderSeq;
  contentEl.innerHTML = `${musicSubtabsHtml('library')}<p class="vkx-sub" style="padding:14px 2px;">Загружаю треки...</p>`;
  bindMusicSubtabs();

  if (!homeCache || force) {
    try {
      homeCache = await invoke('get_home');
    } catch (err) {
      if (renderId !== activeRenderSeq) return;
      contentEl.innerHTML = `${musicSubtabsHtml('library')}<div class="vkx-card"><h3>Моя музыка</h3><p class="vkx-sub">${esc(err)}</p></div>`;
      bindMusicSubtabs();
      return;
    }
    if (renderId !== activeRenderSeq) return;
  }
  updateAuthChips(homeCache.vk_logged_in, homeCache.yt_logged_in);

  let tracks = [];
  if (searchFilter === 'all' || searchFilter === 'vk') tracks = tracks.concat(homeCache.vk_my || []);
  if (searchFilter === 'all' || searchFilter === 'yt') tracks = tracks.concat(homeCache.yt_liked || []);

  if (tracks.length === 0) {
    contentEl.innerHTML = `
      ${musicSubtabsHtml('library')}
      ${sourceFilterHtml()}
      <div class="vkx-card">
        <h3>Моя музыка</h3>
        <p class="vkx-sub" style="margin-bottom:12px;">
          ${homeCache.vk_error ? esc(homeCache.vk_error) : 'Войдите в VK Музыку или YouTube Music, чтобы увидеть свою коллекцию.'}
        </p>
        <div class="vkx-btn-wrap">
          ${!homeCache.vk_logged_in ? '<button id="lib-vk-login" type="button" class="vkx-btn-primary vkx-btn-sm">Войти в VK</button>' : ''}
          ${!homeCache.yt_logged_in ? '<button id="lib-yt-login" type="button" class="vkx-btn-primary vkx-btn-yt vkx-btn-sm">Войти в YouTube</button>' : ''}
        </div>
      </div>`;
    bindMusicSubtabs();
    bindSourceFilter(() => renderLibrary());
    document.getElementById('lib-vk-login')?.addEventListener('click', openVkModal);
    document.getElementById('lib-yt-login')?.addEventListener('click', openYtModal);
    return;
  }

  renderPlaylistView(tracks, 'Моя музыка', {
    prefixHtml: musicSubtabsHtml('library'),
    showSourceFilter: true,
    onRefresh: () => renderLibrary(true)
  });
}

// View 3B: Playlists
async function renderPlaylists() {
  const renderId = ++activeRenderSeq;
  contentEl.innerHTML = `${musicSubtabsHtml('playlists')}<p class="vkx-sub" style="padding:14px 2px;">Загружаю плейлисты...</p>`;
  bindMusicSubtabs();

  try {
    const [rawPlaylists, savedYtPl, vkSelections, ytSelections] = await Promise.all([
      invoke('get_all_playlists'),
      invoke('get_saved_yt_playlist').catch(() => null),
      invoke('get_vk_selections').catch(() => []),
      invoke('get_yt_selections').catch(() => [])
    ]);
    if (renderId !== activeRenderSeq) return;

    let playlists = rawPlaylists || [];
    if (searchFilter !== 'all') playlists = playlists.filter((p) => p.source === searchFilter);

    const savedBannerHtml = savedYtPl
      ? `
        <div id="saved-yt-hero" class="vkx-saved-yt-card">
          <div style="min-width:0;">
            <div style="font-size:11px;font-weight:700;color:var(--yt-color);text-transform:uppercase;">Сохранённый плейлист YouTube</div>
            <div style="font-size:16px;font-weight:700;margin-top:2px;">${esc(savedYtPl.title)}</div>
          </div>
          <span class="vkx-btn-primary vkx-btn-sm">Открыть</span>
        </div>`
      : '';

    const importBarHtml = `
      <div class="vkx-card">
        <div class="vkx-col-gap">
          <input id="yt-playlist-url" class="vkx-input" type="text" aria-label="Ссылка на плейлист YouTube" placeholder="Ссылка на плейлист или Джем YouTube..." />
          <button id="btn-import-yt-pl" type="button" class="vkx-btn-primary" style="width:100%;">+ Добавить с YouTube</button>
        </div>
      </div>`;

    const allPl = [];
    const renderGrid = (list) => list.map((p) => {
      const idx = allPl.length;
      allPl.push(p);
      return `
        <div class="vkx-pl-card" data-pl-idx="${idx}">
          ${p.access_key === 'custom' ? `<button type="button" class="vkx-pl-remove" data-pl-id="${esc(p.id)}" aria-label="Удалить плейлист">✕</button>` : ''}
          ${p.cover_url ? `<img class="vkx-pl-cover" src="${esc(p.cover_url)}" loading="lazy" alt="" />` : `<div class="vkx-pl-cover">♫</div>`}
          <div class="vkx-pl-title">${esc(p.title)}</div>
          <div class="vkx-pl-sub">${esc(p.subtitle)}</div>
        </div>`;
    }).join('');

    const myHtml = playlists.length > 0
      ? `<div class="vkx-pl-grid">${renderGrid(playlists)}</div>`
      : `<p class="vkx-sub" style="margin-bottom:14px;">Мои плейлисты не найдены.</p>`;

    const vkSel = (searchFilter === 'all' || searchFilter === 'vk') ? (vkSelections || []).slice(0, 12) : [];
    const ytSel = (searchFilter === 'all' || searchFilter === 'yt') ? (ytSelections || []).slice(0, 12) : [];

    contentEl.innerHTML = `
      ${musicSubtabsHtml('playlists')}
      ${sourceFilterHtml()}
      ${savedBannerHtml}
      ${importBarHtml}
      <div class="vkx-sec-head"><h2 class="vkx-sec-title">Мои плейлисты</h2></div>
      ${myHtml}
      ${vkSel.length > 0 ? `<div class="vkx-sec-head" style="margin-top:16px;"><h2 class="vkx-sec-title">Подборки VK</h2></div><div class="vkx-pl-grid">${renderGrid(vkSel)}</div>` : ''}
      ${ytSel.length > 0 ? `<div class="vkx-sec-head" style="margin-top:16px;"><h2 class="vkx-sec-title">Подборки YouTube</h2></div><div class="vkx-pl-grid">${renderGrid(ytSel)}</div>` : ''}
    `;

    bindMusicSubtabs();
    bindSourceFilter(() => renderPlaylists());

    const openPl = async (pl) => {
      const seq = ++activeRenderSeq;
      contentEl.innerHTML = `<p class="vkx-sub" style="padding:14px 2px;">Загружаю треки «${esc(pl.title)}»...</p>`;
      const tracks = await invoke('get_playlist_tracks_unified', { playlist: pl }).catch(() => []);
      if (seq !== activeRenderSeq) return;
      renderPlaylistView(tracks, pl.title, {
        playlist: pl,
        onBack: () => renderPlaylists()
      });
    };

    document.getElementById('saved-yt-hero')?.addEventListener('click', () => {
      if (savedYtPl) openPl(savedYtPl);
    });

    const urlInput = document.getElementById('yt-playlist-url');
    const importBtn = document.getElementById('btn-import-yt-pl');
    const doImport = async () => {
      const val = urlInput?.value.trim();
      if (!val) return;
      importBtn.disabled = true;
      importBtn.textContent = 'Загружаю...';
      try {
        const added = await invoke('add_custom_yt_playlist', { urlOrId: val });
        showToast(`Плейлист добавлен: ${added.title}`);
        renderPlaylists();
      } catch (err) {
        showToast('Ошибка: ' + err);
        importBtn.disabled = false;
        importBtn.textContent = '+ Добавить с YouTube';
      }
    };
    importBtn?.addEventListener('click', doImport);
    urlInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') doImport();
    });

    contentEl.querySelectorAll('.vkx-pl-remove').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        await invoke('remove_custom_yt_playlist', { playlistId: btn.dataset.plId }).catch((err) => showToast(err));
        renderPlaylists();
      });
    });

    contentEl.querySelectorAll('.vkx-pl-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.vkx-pl-remove')) return;
        const pl = allPl[Number(card.dataset.plIdx)];
        if (pl) openPl(pl);
      });
    });
  } catch (err) {
    if (renderId !== activeRenderSeq) return;
    contentEl.innerHTML = `${musicSubtabsHtml('playlists')}<div class="vkx-card"><h3>Плейлисты</h3><p class="vkx-sub">${esc(err)}</p></div>`;
    bindMusicSubtabs();
  }
}

// View 3C: Offline
async function renderOffline() {
  const renderId = ++activeRenderSeq;
  contentEl.innerHTML = `${musicSubtabsHtml('offline')}<p class="vkx-sub" style="padding:14px 2px;">Сканирую оффлайн-библиотеку...</p>`;
  bindMusicSubtabs();

  try {
    const [tracks, playlists, stats] = await Promise.all([
      invoke('get_offline_tracks'),
      invoke('get_offline_playlists').catch(() => []),
      invoke('get_audio_cache_stats').catch(() => ({ count: 0, total_bytes: 0 }))
    ]);
    if (renderId !== activeRenderSeq) return;

    const mb = ((stats.total_bytes || 0) / (1024 * 1024)).toFixed(1);
    const hasAnything = (tracks && tracks.length > 0) || (playlists && playlists.length > 0);

    if (!hasAnything) {
      contentEl.innerHTML = `
        ${musicSubtabsHtml('offline')}
        <div class="vkx-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px;">
            <h3 style="margin:0;">Оффлайн-кэш</h3>
            <button id="off-open-dl" type="button" class="vkx-btn-secondary vkx-btn-sm">⬇ Загрузки</button>
          </div>
          <p class="vkx-sub">Пока нет сохранённых треков. Откройте меню «⋮» любого трека и нажмите «Сохранить оффлайн (Opus)».</p>
        </div>`;
      bindMusicSubtabs();
      document.getElementById('off-open-dl')?.addEventListener('click', openDownloadsModal);
      return;
    }

    const playlistsHtml = playlists.length > 0
      ? `
        <div class="vkx-sec-head"><h2 class="vkx-sec-title">Сохранённые плейлисты</h2></div>
        <div class="vkx-pl-grid" style="margin-bottom:16px;">
          ${playlists.map((item, idx) => {
            const p = item.playlist;
            return `
              <div class="vkx-pl-card" data-off-pl="${idx}">
                <button type="button" class="vkx-pl-remove off-pl-del" data-off-pl-id="${esc(p.id)}" aria-label="Удалить плейлист из оффлайна">✕</button>
                ${p.cover_url ? `<img class="vkx-pl-cover" src="${esc(p.cover_url)}" loading="lazy" alt="" />` : `<div class="vkx-pl-cover">♫</div>`}
                <div class="vkx-pl-title">${esc(p.title)}</div>
                <div class="vkx-pl-sub">${item.tracks.length} треков</div>
              </div>`;
          }).join('')}
        </div>`
      : '';

    contentEl.innerHTML = `
      ${musicSubtabsHtml('offline')}
      <div class="vkx-queue-bar">
        <div>
          <div style="font-weight:700;font-size:14.5px;">Оффлайн-доступ</div>
          <div class="vkx-sub">${tracks.length} треков · ${playlists.length} плейлистов · ${mb} МБ</div>
        </div>
        <div class="vkx-btn-wrap">
          <button id="off-open-dl" type="button" class="vkx-btn-secondary vkx-btn-sm">⬇ Загрузки</button>
          <button id="off-refresh" type="button" class="vkx-btn-secondary vkx-btn-sm">↻</button>
        </div>
      </div>
      ${playlistsHtml}
      <div id="off-tracks-section"></div>
    `;
    bindMusicSubtabs();

    document.getElementById('off-open-dl')?.addEventListener('click', openDownloadsModal);
    document.getElementById('off-refresh')?.addEventListener('click', () => renderOffline());

    contentEl.querySelectorAll('.off-pl-del').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        await invoke('remove_offline_playlist', { playlistId: btn.dataset.offPlId });
        renderOffline();
      });
    });

    contentEl.querySelectorAll('[data-off-pl]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.off-pl-del')) return;
        const item = playlists[Number(card.dataset.offPl)];
        if (!item) return;
        renderPlaylistView(item.tracks, item.playlist.title, {
          playlist: item.playlist,
          onBack: () => renderOffline(),
          allowCacheAll: true
        });
      });
    });

    const tracksContainer = document.getElementById('off-tracks-section');
    if (tracks.length > 0 && tracksContainer) {
      tracksContainer.innerHTML = `
        <div class="vkx-sec-head">
          <h2 class="vkx-sec-title">Треки (${tracks.length})</h2>
          <div class="vkx-row-gap">
            <button id="off-play-btn" type="button" class="vkx-btn-primary vkx-btn-sm">▶</button>
            <button id="off-shuffle-btn" type="button" class="vkx-btn-secondary vkx-btn-sm">🔀</button>
          </div>
        </div>
        ${tracks.length > 8 ? `<input id="off-filter-input" class="vkx-input" type="text" style="margin-bottom:10px;" placeholder="Фильтр оффлайн-треков..." />` : ''}
        <div id="off-tracks-list"></div>
      `;
      const listEl = document.getElementById('off-tracks-list');
      let filtered = tracks;
      const draw = () => {
        listEl.innerHTML = renderTrackList(filtered);
        bindTrackClicks(listEl, filtered);
      };
      draw();
      document.getElementById('off-play-btn')?.addEventListener('click', () => {
        if (filtered.length) invoke('play_queue', { tracks: filtered, startIndex: 0 });
      });
      document.getElementById('off-shuffle-btn')?.addEventListener('click', () => {
        if (filtered.length) invoke('play_queue', { tracks: sampleShuffled(filtered), startIndex: 0 });
      });
      const offFilterKeys = tracks.map((t) => `${t.title || ''}\n${t.artist || ''}`.toLowerCase());
      let offFilterTimer = null;
      document.getElementById('off-filter-input')?.addEventListener('input', (e) => {
        const raw = e.target.value;
        if (offFilterTimer) clearTimeout(offFilterTimer);
        offFilterTimer = setTimeout(() => {
          const q = raw.trim().toLowerCase();
          if (!q) {
            filtered = tracks;
          } else {
            const next = [];
            for (let i = 0; i < tracks.length; i++) {
              if (offFilterKeys[i].includes(q)) next.push(tracks[i]);
            }
            filtered = next;
          }
          draw();
        }, 160);
      });
    }
  } catch (err) {
    if (renderId !== activeRenderSeq) return;
    contentEl.innerHTML = `${musicSubtabsHtml('offline')}<div class="vkx-card"><h3>Оффлайн</h3><p class="vkx-sub">${esc(err)}</p></div>`;
    bindMusicSubtabs();
  }
}

// View 3D: Queue
function renderQueue() {
  const q = playerSnapshot?.queue || [];
  if (q.length === 0) {
    contentEl.innerHTML = `
      ${musicSubtabsHtml('queue')}
      <div class="vkx-card">
        <h3>Очередь пуста</h3>
        <p class="vkx-sub" style="margin-bottom:12px;">Запустите любой трек или Мою волну, чтобы наполнить очередь.</p>
        <button id="q-go-home" type="button" class="vkx-btn-primary vkx-btn-sm">Перейти к обзору</button>
      </div>`;
    bindMusicSubtabs();
    document.getElementById('q-go-home')?.addEventListener('click', () => switchView('home'));
    return;
  }

  const totalSec = q.reduce((acc, t) => acc + (Number(t.duration) || 0), 0);
  const mins = Math.floor(totalSec / 60);
  const hasActive = Boolean(playerSnapshot?.current_track);

  contentEl.innerHTML = `
    ${musicSubtabsHtml('queue')}
    <div class="vkx-queue-bar">
      <div class="vkx-sub">Треков: <strong>${q.length}</strong>${mins > 0 ? ` · ${mins} мин` : ''}</div>
      <div class="vkx-btn-wrap">
        ${hasActive ? `<button id="q-scroll-active" type="button" class="vkx-btn-secondary vkx-btn-sm">К текущему</button>` : ''}
        <button id="q-clear-btn" type="button" class="vkx-btn-secondary vkx-btn-sm">${hasActive ? 'Очистить лишнее' : 'Очистить'}</button>
      </div>
    </div>
    <div id="q-list-wrap">${renderTrackList(q, { isQueue: true })}</div>
  `;
  bindMusicSubtabs();
  bindTrackClicks(document.getElementById('q-list-wrap'), q);

  document.getElementById('q-scroll-active')?.addEventListener('click', () => {
    const activeRow = contentEl.querySelector('.vkx-track-row.active');
    if (activeRow) activeRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
    else showToast('Текущий трек не найден в списке');
  });

  document.getElementById('q-clear-btn')?.addEventListener('click', async () => {
    try {
      await invoke('clear_queue', { keepCurrent: hasActive });
      showToast(hasActive ? 'Очередь очищена кроме текущего трека' : 'Очередь очищена');
      renderQueue();
    } catch (err) {
      showToast('Ошибка: ' + err);
    }
  });
}

// View 4: Settings
async function renderSettings() {
  const renderId = ++activeRenderSeq;
  contentEl.innerHTML = `<p class="vkx-sub" style="padding:14px 2px;">Загружаю настройки...</p>`;
  try {
    appConfig = await invoke('get_config');
  } catch (err) {
    if (renderId !== activeRenderSeq) return;
    contentEl.innerHTML = `
      <div class="vkx-card" style="padding:16px;">
        <p class="vkx-sub">Не удалось загрузить настройки: ${esc(err)}</p>
        <button id="btn-retry-settings" type="button" class="vkx-btn-primary" style="margin-top:10px;">Повторить</button>
      </div>`;
    document.getElementById('btn-retry-settings')?.addEventListener('click', () => renderSettings());
    return;
  }
  if (renderId !== activeRenderSeq) return;

  const vkConnected = Boolean(appConfig.vk_cookie || appConfig.vk_token);
  const ytConnected = Boolean(appConfig.yt_cookie && appConfig.yt_sapisid);

  let selectedTheme = appConfig.theme === 'liquid-glass' ? 'retro' : (appConfig.theme || 'obsidian');
  let selectedAccent = appConfig.accent_color || '#4e8cff';
  let selectedDeckVisual = appConfig.deck_visual === 'vinyl' ? 'vinyl' : 'cover';
  let ytMode = appConfig.proxies?.yt?.mode || 'warp';
  if (ytMode !== 'warp' && ytMode !== 'custom') ytMode = 'direct';
  let vkMode = appConfig.proxies?.vk?.mode || 'direct';
  let cacheMaxMb = appConfig.cache_max_mb ?? 1024;

  const themeOptions = [...THEMES];
  if (localStorage.getItem('unimusic_mc_unlocked') === '1' || selectedTheme === 'minecraft') {
    themeOptions.push({ id: 'minecraft', name: 'Minecraft' });
  }
  if (localStorage.getItem('unimusic_tf2_unlocked') === '1' || selectedTheme === 'tf2') {
    themeOptions.push({ id: 'tf2', name: 'Mann Co.' });
  }

  contentEl.innerHTML = `
    <div class="vkx-card">
      <h3>Внешний вид</h3>
      <div class="vkx-setting-group">
        <span class="vkx-setting-label">Тема интерфейса</span>
        <div class="vkx-seg-control" id="theme-seg">
          ${themeOptions.map((t) => `<button type="button" class="vkx-seg-btn ${selectedTheme === t.id ? 'active' : ''}" data-theme="${t.id}">${t.name}</button>`).join('')}
        </div>
      </div>

      <div class="vkx-setting-group">
        <span class="vkx-setting-label">Экран плеера по умолчанию</span>
        <div class="vkx-seg-control" id="deck-visual-seg">
          <button type="button" class="vkx-seg-btn ${selectedDeckVisual === 'cover' ? 'active' : ''}" data-vis="cover">Обложка</button>
          <button type="button" class="vkx-seg-btn ${selectedDeckVisual === 'vinyl' ? 'active' : ''}" data-vis="vinyl">Винил</button>
        </div>
      </div>

      <div class="vkx-setting-group">
        <span class="vkx-setting-label">Акцентный цвет</span>
        <div class="vkx-swatches" id="accent-swatches">
          ${ACCENTS.map(([col, name]) => `
            <button type="button" class="vkx-swatch ${selectedAccent.toLowerCase() === col.toLowerCase() ? 'active' : ''}" data-col="${col}" title="${name}" aria-label="${name}" style="background:${col};"></button>
          `).join('')}
        </div>
      </div>
    </div>

    <div class="vkx-card">
      <h3>Аккаунты</h3>
      <div class="vkx-col-gap">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <div>
            <strong>VK Музыка</strong>
            <p class="vkx-sub">${vkConnected ? 'Подключено' : 'Не выполнен вход'}</p>
          </div>
          <div class="vkx-row-gap">
            <button id="set-vk-login" type="button" class="vkx-btn-primary vkx-btn-sm">${vkConnected ? 'Обновить' : 'Войти'}</button>
            ${vkConnected ? '<button id="set-vk-logout" type="button" class="vkx-btn-secondary vkx-btn-sm">Выйти</button>' : ''}
          </div>
        </div>
        <div class="vkx-divider"></div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <div>
            <strong>YouTube Music</strong>
            <p class="vkx-sub">${ytConnected ? 'Подключено' : 'Гостевой режим'}</p>
          </div>
          <div class="vkx-row-gap">
            <button id="set-yt-login" type="button" class="vkx-btn-primary vkx-btn-yt vkx-btn-sm">${ytConnected ? 'Обновить' : 'Войти'}</button>
            ${ytConnected ? '<button id="set-yt-logout" type="button" class="vkx-btn-secondary vkx-btn-sm">Выйти</button>' : ''}
          </div>
        </div>
      </div>
    </div>

    <div class="vkx-card">
      <h3>Сеть и обход YouTube</h3>
      <p class="vkx-sub" style="margin-bottom:12px;">С домашним VPN выберите «Системный VPN / Напрямую». Без VPN используйте «Авто-обход (DoH + TLS)».</p>
      <div class="vkx-setting-group">
        <span class="vkx-setting-label">YouTube Music</span>
        <div class="vkx-seg-control" id="cfg-yt-seg">
          <button type="button" class="vkx-seg-btn ${ytMode === 'warp' ? 'active' : ''}" data-val="warp">Авто-обход (DoH + TLS)</button>
          <button type="button" class="vkx-seg-btn ${ytMode === 'direct' ? 'active' : ''}" data-val="direct">Системный VPN / Напрямую</button>
          <button type="button" class="vkx-seg-btn ${ytMode === 'custom' ? 'active' : ''}" data-val="custom">Свой прокси</button>
        </div>
        <input id="cfg-yt-url" class="vkx-input" type="text" placeholder="socks5h://127.0.0.1:10808" value="${esc(appConfig.proxies?.yt?.url || '')}" ${ytMode !== 'custom' ? 'disabled' : ''} />
      </div>

      <div class="vkx-setting-group">
        <span class="vkx-setting-label">VK Музыка</span>
        <div class="vkx-seg-control" id="cfg-vk-seg">
          <button type="button" class="vkx-seg-btn ${vkMode === 'direct' ? 'active' : ''}" data-val="direct">Напрямую</button>
          <button type="button" class="vkx-seg-btn ${vkMode === 'system' ? 'active' : ''}" data-val="system">Системный</button>
          <button type="button" class="vkx-seg-btn ${vkMode === 'custom' ? 'active' : ''}" data-val="custom">Свой</button>
        </div>
        <input id="cfg-vk-url" class="vkx-input" type="text" placeholder="socks5://127.0.0.1:1080" value="${esc(appConfig.proxies?.vk?.url || '')}" ${vkMode !== 'custom' ? 'disabled' : ''} />
      </div>

      <div class="vkx-row-gap" style="justify-content:space-between;">
        <button id="btn-clear-stream-cache" type="button" class="vkx-btn-secondary vkx-btn-sm">Сбросить потоки</button>
        <button id="cfg-save-net" type="button" class="vkx-btn-primary vkx-btn-sm">Сохранить сеть</button>
      </div>
    </div>

    <div class="vkx-card">
      <h3>Воспроизведение и оффлайн-кэш</h3>
      <div class="vkx-col-gap">
        <label class="vkx-switch-row">
          <span>Нормализация громкости</span>
          <input id="cfg-norm" type="checkbox" ${appConfig.normalize_audio ? 'checked' : ''} />
        </label>
        <label class="vkx-switch-row">
          <span>Бесконечная авто-волна</span>
          <input id="cfg-auto-wave" type="checkbox" ${appConfig.auto_wave !== false ? 'checked' : ''} />
        </label>
        <label class="vkx-switch-row">
          <span>Вращение винила</span>
          <input id="cfg-spin" type="checkbox" ${appConfig.spin_vinyl !== false ? 'checked' : ''} />
        </label>
        <label class="vkx-switch-row">
          <span>Автосохранение прослушанных треков (Opus)</span>
          <input id="cfg-cache-tracks" type="checkbox" ${appConfig.cache_tracks === true ? 'checked' : ''} />
        </label>

        <div class="vkx-setting-group" style="margin-top:4px;">
          <span class="vkx-setting-label">Лимит кэша (Opus)</span>
          <div class="vkx-seg-control" id="cfg-cache-seg">
            ${[
              [512, '512 МБ'],
              [1024, '1 ГБ'],
              [2048, '2 ГБ'],
              [5120, '5 ГБ'],
              [0, 'Без лимита']
            ].map(([mb, lbl]) => `<button type="button" class="vkx-seg-btn ${cacheMaxMb === mb ? 'active' : ''}" data-mb="${mb}">${lbl}</button>`).join('')}
          </div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <span id="audio-cache-stats" class="vkx-sub">Кэш: проверяю...</span>
          <div class="vkx-row-gap">
            <button id="btn-settings-downloads" type="button" class="vkx-btn-secondary vkx-btn-sm">Загрузки</button>
            <button id="btn-clear-audio-cache" type="button" class="vkx-btn-secondary vkx-btn-sm">Очистить кэш</button>
          </div>
        </div>
      </div>
    </div>

    <div class="vkx-card">
      <h3>Обновления (OTA)</h3>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <div style="min-width:0;flex:1;">
          <strong>ScoutDeck</strong>
          <p id="settings-ota-status" class="vkx-sub">Проверка релизов GitHub</p>
        </div>
        <button id="btn-check-ota" type="button" class="vkx-btn-secondary vkx-btn-sm">Проверить</button>
      </div>
    </div>
  `;

  const ytUrlInput = document.getElementById('cfg-yt-url');
  const vkUrlInput = document.getElementById('cfg-vk-url');

  const persistSettings = async (showToastMsg = '') => {
    const updated = {
      ...appConfig,
      theme: selectedTheme,
      accent_color: selectedAccent,
      deck_visual: selectedDeckVisual,
      spin_vinyl: document.getElementById('cfg-spin')?.checked ?? true,
      normalize_audio: document.getElementById('cfg-norm')?.checked ?? false,
      auto_wave: document.getElementById('cfg-auto-wave')?.checked ?? true,
      cache_tracks: document.getElementById('cfg-cache-tracks')?.checked ?? false,
      cache_max_mb: cacheMaxMb,
      proxies: {
        yt: { mode: ytMode, url: ytUrlInput?.value.trim() || '' },
        vk: { mode: vkMode, url: vkUrlInput?.value.trim() || '' }
      }
    };
    applyTheme(selectedTheme, selectedAccent);
    try {
      await invoke('save_app_config', { newCfg: updated });
      appConfig = updated;
      if (playerSnapshot) applySnapshot(playerSnapshot);
      if (showToastMsg) showToast(showToastMsg);
    } catch (err) {
      showToast('Ошибка сохранения: ' + err);
    }
  };

  const refreshCacheStats = async () => {
    const el = document.getElementById('audio-cache-stats');
    if (!el) return;
    try {
      const st = await invoke('get_audio_cache_stats');
      const mb = ((st.total_bytes || 0) / (1024 * 1024)).toFixed(1);
      el.textContent = `В кэше: ${st.count} треков (${mb} МБ)`;
    } catch {
      el.textContent = 'Кэш: 0 треков';
    }
  };
  refreshCacheStats();

  contentEl.querySelectorAll('#theme-seg [data-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedTheme = btn.dataset.theme;
      contentEl.querySelectorAll('#theme-seg [data-theme]').forEach((b) => b.classList.toggle('active', b === btn));
      persistSettings();
    });
  });

  contentEl.querySelectorAll('#deck-visual-seg [data-vis]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedDeckVisual = btn.dataset.vis;
      contentEl.querySelectorAll('#deck-visual-seg [data-vis]').forEach((b) => b.classList.toggle('active', b === btn));
      persistSettings();
    });
  });

  contentEl.querySelectorAll('#accent-swatches .vkx-swatch').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedAccent = btn.dataset.col;
      contentEl.querySelectorAll('#accent-swatches .vkx-swatch').forEach((b) => b.classList.toggle('active', b === btn));
      persistSettings();
    });
  });

  document.getElementById('set-vk-login')?.addEventListener('click', openVkModal);
  document.getElementById('set-vk-logout')?.addEventListener('click', async () => {
    await invoke('logout_vk');
    homeCache = null;
    renderSettings();
  });
  document.getElementById('set-yt-login')?.addEventListener('click', openYtModal);
  document.getElementById('set-yt-logout')?.addEventListener('click', async () => {
    await invoke('logout_yt');
    homeCache = null;
    renderSettings();
  });

  contentEl.querySelectorAll('#cfg-yt-seg [data-val]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ytMode = btn.dataset.val;
      contentEl.querySelectorAll('#cfg-yt-seg [data-val]').forEach((b) => b.classList.toggle('active', b === btn));
      if (ytUrlInput) ytUrlInput.disabled = ytMode !== 'custom';
      persistSettings();
    });
  });

  contentEl.querySelectorAll('#cfg-vk-seg [data-val]').forEach((btn) => {
    btn.addEventListener('click', () => {
      vkMode = btn.dataset.val;
      contentEl.querySelectorAll('#cfg-vk-seg [data-val]').forEach((b) => b.classList.toggle('active', b === btn));
      if (vkUrlInput) vkUrlInput.disabled = vkMode !== 'custom';
      persistSettings();
    });
  });

  document.getElementById('cfg-save-net')?.addEventListener('click', () => {
    homeCache = null;
    persistSettings('Настройки сети сохранены');
  });

  document.getElementById('btn-clear-stream-cache')?.addEventListener('click', async () => {
    await invoke('clear_stream_cache').catch(() => {});
    showToast('Кэш потоков очищен');
  });

  ['cfg-norm', 'cfg-auto-wave', 'cfg-spin', 'cfg-cache-tracks'].forEach((id) => {
    document.getElementById(id)?.addEventListener('change', () => persistSettings());
  });

  contentEl.querySelectorAll('#cfg-cache-seg [data-mb]').forEach((btn) => {
    btn.addEventListener('click', () => {
      cacheMaxMb = Number(btn.dataset.mb);
      contentEl.querySelectorAll('#cfg-cache-seg [data-mb]').forEach((b) => b.classList.toggle('active', b === btn));
      persistSettings();
    });
  });

  document.getElementById('btn-settings-downloads')?.addEventListener('click', openDownloadsModal);
  document.getElementById('btn-clear-audio-cache')?.addEventListener('click', async () => {
    try {
      const removed = await invoke('clear_audio_cache');
      cachedTrackIds.clear();
      refreshCacheStats();
      showToast(`Удалено файлов кэша: ${removed}`);
    } catch (err) {
      showToast('Ошибка: ' + err);
    }
  });

  const otaBtn = document.getElementById('btn-check-ota');
  if (otaBtn) otaBtn.onclick = () => checkForUpdates(true);
}

// Equalizer
function renderEqualizer() {
  if (!eqPresetsEl || !eqSlidersEl) return;
  const preset = appConfig?.eq_preset || 'flat';
  const bands = appConfig?.eq_bands?.length === 10 ? appConfig.eq_bands : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

  eqPresetsEl.innerHTML = EQ_PRESETS.map(
    (p) => `<button type="button" class="eq-preset-btn ${p.id === preset ? 'active' : ''}" data-preset="${p.id}">${p.name}</button>`
  ).join('');

  eqSlidersEl.innerHTML = EQ_FREQS.map((freq, idx) => {
    const val = bands[idx] ?? 0;
    return `
      <div class="eq-col">
        <span class="eq-db" id="eq-db-${idx}">${val > 0 ? '+' : ''}${val}</span>
        <input type="range" min="-12" max="12" step="0.5" value="${val}" class="eq-range" data-band="${idx}" aria-label="${freq} Гц" />
        <span class="eq-freq">${freq}</span>
      </div>`;
  }).join('');

  eqPresetsEl.querySelectorAll('.eq-preset-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const found = EQ_PRESETS.find((p) => p.id === btn.dataset.preset);
      if (!found) return;
      if (!appConfig) appConfig = await invoke('get_config').catch(() => ({}));
      appConfig.eq_preset = found.id;
      appConfig.eq_bands = [...found.bands];
      await invoke('set_equalizer', { preset: found.id, bands: found.bands });
      renderEqualizer();
    });
  });

  let eqInputTimer = null;
  eqSlidersEl.querySelectorAll('.eq-range').forEach((slider) => {
    slider.addEventListener('input', () => {
      const idx = Number(slider.dataset.band);
      const val = Number(slider.value);
      if (!appConfig) appConfig = { eq_bands: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] };
      if (!Array.isArray(appConfig.eq_bands) || appConfig.eq_bands.length !== 10) {
        appConfig.eq_bands = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      }
      appConfig.eq_bands[idx] = val;
      appConfig.eq_preset = 'custom';
      const dbEl = document.getElementById(`eq-db-${idx}`);
      if (dbEl) dbEl.textContent = `${val > 0 ? '+' : ''}${val}`;
      eqPresetsEl.querySelectorAll('.eq-preset-btn').forEach((b) => b.classList.remove('active'));
      clearTimeout(eqInputTimer);
      eqInputTimer = setTimeout(() => {
        invoke('set_equalizer', { preset: 'custom', bands: appConfig.eq_bands }).catch(() => {});
      }, 60);
    });
    slider.addEventListener('change', async () => {
      clearTimeout(eqInputTimer);
      if (!appConfig?.eq_bands) return;
      await invoke('set_equalizer', { preset: 'custom', bands: appConfig.eq_bands });
    });
  });
}

// Smart Lyrics
function loadLyricsOffset(trackId) {
  const saved = Number(localStorage.getItem(`scoutdeck_lrc_off_${trackId}`));
  lyricsOffsetSec = Number.isFinite(saved) ? saved : 0;
  if (lyricsOffsetLabel) {
    lyricsOffsetLabel.textContent = lyricsOffsetSec === 0 ? '0.0s' : `${lyricsOffsetSec > 0 ? '+' : ''}${lyricsOffsetSec.toFixed(1)}s`;
  }
}

function adjustLyricsOffset(delta) {
  if (!currentLyricsTrackId) return;
  lyricsOffsetSec = delta === null ? 0 : Math.round((lyricsOffsetSec + delta) * 10) / 10;
  localStorage.setItem(`scoutdeck_lrc_off_${currentLyricsTrackId}`, String(lyricsOffsetSec));
  if (lyricsOffsetLabel) {
    lyricsOffsetLabel.textContent = lyricsOffsetSec === 0 ? '0.0s' : `${lyricsOffsetSec > 0 ? '+' : ''}${lyricsOffsetSec.toFixed(1)}s`;
  }
  lastActiveLyricIdx = -1;
  syncLyricsHighlight(playerSnapshot?.position || 0);
}

function syncLyricsHighlight(posSec) {
  if (!lyricsActive || !currentLyricsData || !currentLyricsData.synced || !lyricsBody) return;
  const effectivePos = posSec + lyricsOffsetSec;
  const lines = currentLyricsData.lines;
  let activeIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].time_sec !== null && lines[i].time_sec <= effectivePos) activeIdx = i;
    else if (lines[i].time_sec !== null && lines[i].time_sec > effectivePos) break;
  }
  if (activeIdx === lastActiveLyricIdx) return;
  lastActiveLyricIdx = activeIdx;

  const rowEls = lyricsBody.querySelectorAll('.lyric-line');
  rowEls.forEach((el, idx) => {
    el.classList.toggle('active', idx === activeIdx);
    el.classList.toggle('past', activeIdx >= 0 && idx < activeIdx);
  });

  if (lyricsAutoScroll && activeIdx >= 0 && rowEls[activeIdx]) {
    rowEls[activeIdx].scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

function renderLyricsResult(res) {
  currentLyricsData = res;
  if (lyricsSourceBadge) {
    lyricsSourceBadge.textContent = res.synced ? (res.source || 'Синхронно') : (res.source || 'Текст');
    lyricsSourceBadge.classList.remove('hidden');
  }
  btnLyricsAutoScroll?.classList.toggle('hidden', !res.synced);
  lyricsSyncControls?.classList.toggle('hidden', !res.synced);
  if (currentLyricsTrackId) loadLyricsOffset(currentLyricsTrackId);

  lyricsBody.innerHTML = (res.lines || [])
    .map((line, idx) => {
      const cls = res.synced ? 'lyric-line synced' : 'lyric-line plain';
      return `<div class="${cls}" data-lidx="${idx}">${line.text ? esc(line.text) : '&nbsp;'}</div>`;
    })
    .join('');

  if (res.synced) {
    lyricsBody.querySelectorAll('.lyric-line.synced').forEach((el) => {
      el.addEventListener('click', () => {
        const idx = Number(el.dataset.lidx);
        const t = res.lines[idx]?.time_sec;
        if (typeof t === 'number') {
          const target = Math.max(0, t - lyricsOffsetSec);
          invoke('seek_to', { position: target });
          syncLyricsHighlight(target);
        }
      });
    });
    syncLyricsHighlight(playerSnapshot?.position || 0);
  }
}

async function loadSmartLyrics(track) {
  if (!track || !lyricsBody) return;
  currentLyricsTrackId = track.id;
  currentLyricsData = null;
  lastActiveLyricIdx = -1;
  lyricsSourceBadge?.classList.add('hidden');
  lyricsBody.innerHTML = `<p class="vkx-sub" style="text-align:center;padding:28px 0;">Ищу текст...</p>`;

  try {
    const res = await invoke('get_smart_lyrics', { track });
    if (currentLyricsTrackId !== track.id) return;
    renderLyricsResult(res);
  } catch (err) {
    if (currentLyricsTrackId !== track.id) return;
    const guessed = (track.title || '').replace(/\[[^\]]*\]|\([^\)]*\)/g, '').split('|')[0].trim();
    lyricsBody.innerHTML = `
      <div class="vkx-col-gap" style="align-items:center;text-align:center;padding:18px 4px;">
        <p class="vkx-sub">${esc(String(err))}</p>
        <div class="vkx-row-gap" style="width:100%;">
          <input id="lyrics-manual-q" class="vkx-input" type="text" value="${esc(guessed)}" placeholder="Название трека..." />
          <button id="btn-lyrics-manual" type="button" class="vkx-btn-primary vkx-btn-sm">Найти</button>
        </div>
      </div>`;
    const qInput = document.getElementById('lyrics-manual-q');
    const qBtn = document.getElementById('btn-lyrics-manual');
    const runManual = async () => {
      const q = qInput?.value.trim();
      if (!q) return;
      qBtn.disabled = true;
      try {
        const res = await invoke('search_lyrics_manual', { query: q, duration: track.duration || 0 });
        if (currentLyricsTrackId !== track.id) return;
        renderLyricsResult(res);
      } catch (e2) {
        showToast(String(e2));
        qBtn.disabled = false;
      }
    };
    qBtn?.addEventListener('click', runManual);
    qInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') runManual();
    });
  }
}

document.getElementById('btn-lyrics-slower')?.addEventListener('click', () => adjustLyricsOffset(-0.5));
document.getElementById('btn-lyrics-faster')?.addEventListener('click', () => adjustLyricsOffset(0.5));
lyricsOffsetLabel?.addEventListener('click', () => adjustLyricsOffset(null));

btnLyricsAutoScroll?.addEventListener('click', () => {
  lyricsAutoScroll = !lyricsAutoScroll;
  btnLyricsAutoScroll.classList.toggle('active', lyricsAutoScroll);
  if (lyricsAutoScroll && lastActiveLyricIdx >= 0) {
    lyricsBody?.querySelector(`.lyric-line[data-lidx="${lastActiveLyricIdx}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
});

// Now Playing Controls & Stage Switcher
document.getElementById('btn-np-close')?.addEventListener('click', () => toggleNowPlaying(false));
document.getElementById('btn-np-more')?.addEventListener('click', openNpOptionsSheet);
btnNpOptions?.addEventListener('click', openNpOptionsSheet);

document.querySelectorAll('.np-mode-btn').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const mode = btn.dataset.npMode;
    if (mode === 'lyrics') {
      const track = playerSnapshot?.current_track;
      if (!track) return;
      lyricsActive = true;
      syncStageMode();
      if (currentLyricsTrackId !== track.id || !currentLyricsData) loadSmartLyrics(track);
      else syncLyricsHighlight(playerSnapshot?.position || 0);
      return;
    }
    lyricsActive = false;
    if (!appConfig) appConfig = await invoke('get_config').catch(() => ({}));
    appConfig.deck_visual = mode;
    syncStageMode();
    await invoke('save_app_config', { newCfg: appConfig }).catch(() => {});
  });
});

btnNpLyrics?.addEventListener('click', () => {
  const track = playerSnapshot?.current_track;
  if (!track) return;
  lyricsActive = !lyricsActive;
  syncStageMode();
  if (lyricsActive) {
    if (currentLyricsTrackId !== track.id || !currentLyricsData) loadSmartLyrics(track);
    else syncLyricsHighlight(playerSnapshot?.position || 0);
  }
});

document.getElementById('btn-np-queue')?.addEventListener('click', () => {
  switchView('queue');
});

document.getElementById('btn-eq-toggle')?.addEventListener('click', async () => {
  if (!appConfig) appConfig = await invoke('get_config').catch(() => ({}));
  renderEqualizer();
  eqModal?.classList.remove('hidden');
});

document.getElementById('btn-close-eq')?.addEventListener('click', () => eqModal?.classList.add('hidden'));
eqModal?.addEventListener('click', (e) => {
  if (e.target === eqModal) eqModal.classList.add('hidden');
});

btnNpAdd?.addEventListener('click', () => {
  const track = playerSnapshot?.current_track;
  if (track) openTrackActionSheet(track);
});

npSleepPill?.addEventListener('click', async () => {
  await invoke('set_sleep_timer', { minutes: 0 });
  showToast('Таймер сна отменён');
});

const safeInvoke = (cmd, args = {}) =>
  invoke(cmd, args).catch((err) => showToast('Ошибка: ' + err));

btnPlay?.addEventListener('click', () => safeInvoke('toggle_play'));
btnMiniPlay?.addEventListener('click', (e) => {
  e.stopPropagation();
  safeInvoke('toggle_play');
});
btnNext?.addEventListener('click', () => safeInvoke('next_track'));
btnPrev?.addEventListener('click', () => safeInvoke('prev_track'));
btnShuffle?.addEventListener('click', () => safeInvoke('toggle_shuffle'));
btnRepeat?.addEventListener('click', () => safeInvoke('cycle_repeat'));
btnLike?.addEventListener('click', () => handleLikeOrSaveTrack(playerSnapshot?.current_track));
btnMiniLike?.addEventListener('click', (e) => {
  e.stopPropagation();
  handleLikeOrSaveTrack(playerSnapshot?.current_track);
});

seekSlider?.addEventListener('input', () => {
  isSeeking = true;
  if (timeCurrentEl) timeCurrentEl.textContent = fmtTime(Number(seekSlider.value));
  setSliderFill(seekSlider);
});

seekSlider?.addEventListener('change', () => {
  isSeeking = false;
  safeInvoke('seek_to', { position: Number(seekSlider.value) });
});

// Options sheet handlers
async function saveOptionPatch(patch) {
  if (!appConfig) appConfig = await invoke('get_config').catch(() => ({}));
  Object.assign(appConfig, patch);
  await invoke('save_app_config', { newCfg: appConfig }).catch(() => {});
  if (playerSnapshot) applySnapshot(playerSnapshot);
}

optSpinVinyl?.addEventListener('change', () => saveOptionPatch({ spin_vinyl: optSpinVinyl.checked }));
optNormalize?.addEventListener('change', () => saveOptionPatch({ normalize_audio: optNormalize.checked }));
optCacheTracks?.addEventListener('change', () => saveOptionPatch({ cache_tracks: optCacheTracks.checked }));

document.querySelectorAll('[data-deck-sleep]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const mins = Number(btn.dataset.deckSleep);
    await invoke('set_sleep_timer', { minutes: mins });
    showToast(mins === 0 ? 'Таймер сна выключен' : `Таймер сна: ${mins} мин`);
    closeSheets();
  });
});

document.getElementById('mob-opt-cache')?.addEventListener('click', async () => {
  closeSheets();
  await toggleTrackOfflineCache(playerSnapshot?.current_track);
});
document.getElementById('mob-opt-save-yt')?.addEventListener('click', async () => {
  const track = playerSnapshot?.current_track;
  closeSheets();
  if (!track) return;
  try {
    const res = await invoke('save_track_to_yt_playlist', { track });
    showToast(`Сохранено в «${res.playlist_title}»`);
  } catch (err) {
    showToast('Ошибка: ' + err);
  }
});
document.getElementById('mob-opt-save-vk')?.addEventListener('click', async () => {
  const track = playerSnapshot?.current_track;
  closeSheets();
  if (!track) return;
  try {
    const added = await invoke('save_track_to_vk', { track });
    showToast(`Добавлено в Мою музыку VK: ${added}`);
  } catch (err) {
    showToast('Ошибка: ' + err);
  }
});
document.getElementById('opt-open-downloads')?.addEventListener('click', () => {
  closeSheets();
  openDownloadsModal();
});

// VK & YT Auth Modals
const vkLoginInput = document.getElementById('vk-login-input');
const vkPassInput = document.getElementById('vk-pass-input');
const vk2faInput = document.getElementById('vk-2fa-input');
const vkCaptchaBox = document.getElementById('vk-captcha-box');
const vkCaptchaImg = document.getElementById('vk-captcha-img');
const vkCaptchaInput = document.getElementById('vk-captcha-input');
const vkLoginErr = document.getElementById('vk-login-err');
const btnVkSubmit = document.getElementById('btn-vk-submit');
const vkTokenInput = document.getElementById('vk-token-input');
let vkCaptchaSid = null;

function openVkModal() {
  if (vkLoginErr) vkLoginErr.textContent = '';
  vk2faInput?.classList.add('hidden');
  vkCaptchaBox?.classList.add('hidden');
  if (vk2faInput) vk2faInput.value = '';
  if (vkCaptchaInput) vkCaptchaInput.value = '';
  vkCaptchaSid = null;
  vkModal?.classList.remove('hidden');
}

function openYtModal() {
  const ytErr = document.getElementById('yt-login-err');
  if (ytErr) ytErr.textContent = '';
  ytModal?.classList.remove('hidden');
}

btnVkChip?.addEventListener('click', () => {
  if (homeCache?.vk_logged_in) switchView('settings');
  else openVkModal();
});

btnYtChip?.addEventListener('click', () => {
  if (homeCache?.yt_logged_in) switchView('settings');
  else openYtModal();
});

document.getElementById('btn-close-vk')?.addEventListener('click', () => vkModal?.classList.add('hidden'));
vkModal?.addEventListener('click', (e) => {
  if (e.target === vkModal) vkModal.classList.add('hidden');
});

document.getElementById('btn-vk-browser')?.addEventListener('click', () => {
  vkModal?.classList.add('hidden');
  invoke('open_vk_login').catch((err) => {
    vkModal?.classList.remove('hidden');
    if (vkLoginErr) vkLoginErr.textContent = String(err);
    showToast('Ошибка входа VK: ' + err);
  });
});

btnVkSubmit?.addEventListener('click', async () => {
  if (vkLoginErr) vkLoginErr.textContent = '';
  btnVkSubmit.disabled = true;
  btnVkSubmit.textContent = 'Вход...';
  try {
    const res = await invoke('vk_login_password', {
      login: vkLoginInput.value,
      password: vkPassInput.value,
      code2fa: vk2faInput.classList.contains('hidden') ? null : vk2faInput.value,
      captchaSid: vkCaptchaSid,
      captchaKey: vkCaptchaBox.classList.contains('hidden') ? null : vkCaptchaInput.value
    });
    if (res.status === 'ok') {
      vkModal?.classList.add('hidden');
    } else if (res.status === 'need2fa') {
      vk2faInput?.classList.remove('hidden');
      vkLoginErr.textContent = res.message || 'Введите код 2FA';
    } else if (res.status === 'need_captcha') {
      vkCaptchaSid = res.captcha_sid;
      vkCaptchaImg.src = res.captcha_img;
      vkCaptchaBox?.classList.remove('hidden');
      vkLoginErr.textContent = 'Введите код с картинки';
    } else {
      const msg = res.message || 'Ошибка авторизации';
      vkLoginErr.textContent = /слишком много|too many|rate/i.test(msg)
        ? 'VK ограничил вход по паролю: нажмите «Войти через окно VK» выше.'
        : msg;
    }
  } catch (err) {
    if (vkLoginErr) vkLoginErr.textContent = String(err);
  } finally {
    btnVkSubmit.disabled = false;
    btnVkSubmit.textContent = 'Войти по логину и паролю';
  }
});

document.getElementById('btn-vk-token-submit')?.addEventListener('click', async () => {
  if (vkLoginErr) vkLoginErr.textContent = '';
  try {
    await invoke('vk_login_token', { token: vkTokenInput.value });
    vkModal?.classList.add('hidden');
  } catch (err) {
    if (vkLoginErr) vkLoginErr.textContent = String(err);
  }
});

document.getElementById('btn-close-yt')?.addEventListener('click', () => ytModal?.classList.add('hidden'));
ytModal?.addEventListener('click', (e) => {
  if (e.target === ytModal) ytModal.classList.add('hidden');
});

document.getElementById('btn-yt-open-browser')?.addEventListener('click', () => {
  ytModal?.classList.add('hidden');
  invoke('open_yt_login').catch((err) => {
    ytModal?.classList.remove('hidden');
    const ytErr = document.getElementById('yt-login-err');
    if (ytErr) ytErr.textContent = String(err);
    showToast('Ошибка входа YT: ' + err);
  });
});

document.getElementById('btn-yt-cookie-submit')?.addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  const input = document.getElementById('yt-cookie-input');
  const ytErr = document.getElementById('yt-login-err');
  const cookie = input?.value.trim() || '';
  if (!cookie) {
    if (ytErr) ytErr.textContent = 'Вставьте Cookie от music.youtube.com';
    return;
  }
  btn.disabled = true;
  btn.textContent = 'Проверка...';
  if (ytErr) ytErr.textContent = '';
  try {
    await invoke('yt_login_cookie', { cookie });
    ytModal?.classList.add('hidden');
    if (input) input.value = '';
    showToast('Вход в YouTube Music выполнен');
  } catch (err) {
    if (ytErr) ytErr.textContent = String(err);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Войти по Cookie';
  }
});

// Downloads Queue Modal
function renderDownloadQueue(snap) {
  if (!snap) return;
  const total = snap.total || 0;
  const done = snap.completed || 0;
  const failed = snap.failed || 0;
  const pct = total > 0 ? Math.round(((done + failed) / total) * 100) : 0;

  if (btnDownloadsChip) {
    btnDownloadsChip.classList.toggle('hidden', total === 0);
    btnDownloadsChip.classList.toggle('online', Boolean(snap.active));
  }
  if (dlChipLabel) {
    dlChipLabel.textContent = total > 0 ? `${done}/${total}` : '0';
  }
  if (dlModalSub) {
    dlModalSub.textContent = total === 0
      ? 'Очередь загрузок пуста'
      : `Готово: ${done} из ${total}${failed > 0 ? ` · Ошибок: ${failed}` : ''}${snap.active ? ' · Загрузка...' : ''}`;
  }
  if (dlProgressBar) dlProgressBar.style.width = `${pct}%`;

  if (dlItemsList) {
    if (total === 0) {
      dlItemsList.innerHTML = `<p class="vkx-sub" style="text-align:center;padding:18px 0;">Нет активных загрузок.</p>`;
    } else {
      dlItemsList.innerHTML = (snap.items || []).map((item) => {
        const col = item.status === 'done' ? 'var(--online)' : item.status === 'error' ? 'var(--danger)' : item.status === 'downloading' ? 'var(--accent)' : 'var(--text-dim)';
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 10px;border-radius:10px;background:var(--surface);">
            <div style="min-width:0;flex:1;">
              <div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(item.track.title)}</div>
              <div class="vkx-sub" style="font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(item.track.artist)} · ${item.track.source.toUpperCase()}${item.error ? `: ${esc(item.error)}` : ''}</div>
            </div>
            <span style="font-size:12px;font-weight:700;flex-shrink:0;color:${col};">${esc(item.stage)}</span>
          </div>`;
      }).join('');
    }
  }
}

async function openDownloadsModal() {
  downloadsModal?.classList.remove('hidden');
  try {
    const snap = await invoke('get_download_queue');
    renderDownloadQueue(snap);
  } catch {}
}

btnDownloadsChip?.addEventListener('click', openDownloadsModal);
document.getElementById('btn-close-downloads')?.addEventListener('click', () => downloadsModal?.classList.add('hidden'));
downloadsModal?.addEventListener('click', (e) => {
  if (e.target === downloadsModal) downloadsModal.classList.add('hidden');
});
document.getElementById('btn-dl-retry')?.addEventListener('click', () => invoke('retry_failed_downloads').catch((e) => showToast(e)));
document.getElementById('btn-dl-clear')?.addEventListener('click', () => invoke('clear_finished_downloads').catch((e) => showToast(e)));
document.getElementById('btn-dl-cancel')?.addEventListener('click', () => invoke('cancel_pending_downloads').catch((e) => showToast(e)));

// Secret Easter Eggs on Brand Tap
let mcClicks = 0;
let mcTimer = null;
document.getElementById('btn-topbar-brand')?.addEventListener('click', async () => {
  if (currentView !== 'home') {
    switchView('home');
    return;
  }
  mcClicks++;
  clearTimeout(mcTimer);
  mcTimer = setTimeout(() => { mcClicks = 0; }, 2200);
  if (mcClicks === 3) {
    showToast('Секрет близко... (ещё 2 нажатия)');
  } else if (mcClicks >= 5) {
    mcClicks = 0;
    localStorage.setItem('unimusic_mc_unlocked', '1');
    const nextTheme = appConfig?.theme === 'minecraft' ? 'obsidian' : 'minecraft';
    if (appConfig) {
      appConfig = { ...appConfig, theme: nextTheme };
      await invoke('save_app_config', { newCfg: appConfig }).catch(() => {});
    }
    applyTheme(nextTheme, appConfig?.accent_color);
    showToast(nextTheme === 'minecraft' ? 'Секретная тема Minecraft включена' : 'Возвращена тема AMOLED');
  }
});

// Single Unified 120fps Touch Gesture Engine (Zero Flicker)
function initGestures() {
  // Mini-player gestures: tap to expand, swipe up to expand, swipe left/right to skip
  if (vkxMini) {
    let startX = 0;
    let startY = 0;
    let dx = 0;
    let dy = 0;
    let tracking = false;
    let axis = null;
    let rafId = 0;

    const applyMiniFrame = () => {
      rafId = 0;
      if (!tracking || axis !== 'x') return;
      const clamped = Math.max(-72, Math.min(72, dx * 0.55));
      vkxMini.style.transform = `translate3d(${clamped}px, 0, 0)`;
    };

    vkxMini.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1 || e.target.closest('button')) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      dx = 0;
      dy = 0;
      axis = null;
      tracking = true;
      vkxMini.style.transition = 'none';
    }, { passive: true });

    vkxMini.addEventListener('touchmove', (e) => {
      if (!tracking || e.touches.length !== 1) return;
      dx = e.touches[0].clientX - startX;
      dy = e.touches[0].clientY - startY;
      if (!axis && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
        axis = Math.abs(dy) > Math.abs(dx) ? 'y' : 'x';
      }
      if (axis === 'x' && !rafId) rafId = requestAnimationFrame(applyMiniFrame);
    }, { passive: true });

    const endMini = () => {
      if (!tracking) return;
      tracking = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      vkxMini.style.transition = 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)';
      vkxMini.style.transform = '';
      if (axis === 'x' && Math.abs(dx) > 54) {
        if (dx < 0) invoke('next_track');
        else invoke('prev_track');
      } else if (axis === 'y' && dy < -34) {
        toggleNowPlaying(true);
      }
    };

    vkxMini.addEventListener('touchend', endMini, { passive: true });
    vkxMini.addEventListener('touchcancel', endMini, { passive: true });
    vkxMini.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      if (Math.abs(dx) < 12 && Math.abs(dy) < 12) toggleNowPlaying(true);
    });
  }

  // Fullscreen Now Playing gestures: swipe down to close sheet, swipe left/right on stage to skip track
  if (vkxNp) {
    let startX = 0;
    let startY = 0;
    let dx = 0;
    let dy = 0;
    let tracking = false;
    let axis = null;
    let rafId = 0;

    const applyNpFrame = () => {
      rafId = 0;
      if (!tracking) return;
      if (axis === 'y' && dy > 0) {
        const y = Math.min(dy * 0.9, 440);
        vkxNp.style.transform = `translate3d(0, ${y}px, 0)`;
      } else if (axis === 'x' && npStage && !lyricsActive) {
        const x = Math.max(-120, Math.min(120, dx * 0.72));
        npStage.style.transform = `translate3d(${x}px, 0, 0)`;
        npStage.style.opacity = String(Math.max(0.45, 1 - Math.abs(x) / 210));
      }
    };

    vkxNp.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      if (!vkxNp.classList.contains('open')) return;
      if (e.target.closest('button, input, .np-lyrics-body')) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      dx = 0;
      dy = 0;
      axis = null;
      tracking = true;
      vkxNp.style.transition = 'none';
      if (npStage) npStage.style.transition = 'none';
    }, { passive: true });

    vkxNp.addEventListener('touchmove', (e) => {
      if (!tracking || e.touches.length !== 1) return;
      dx = e.touches[0].clientX - startX;
      dy = e.touches[0].clientY - startY;
      if (!axis && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
        axis = Math.abs(dy) >= Math.abs(dx) ? 'y' : 'x';
      }
      if (!rafId) rafId = requestAnimationFrame(applyNpFrame);
    }, { passive: true });

    const endNp = () => {
      if (!tracking) return;
      tracking = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }

      if (axis === 'x' && npStage && !lyricsActive && Math.abs(dx) > 58) {
        const dir = dx < 0 ? -1 : 1;
        npStage.style.transition = 'transform 0.14s ease-out, opacity 0.14s ease-out';
        npStage.style.transform = `translate3d(${dir * 42}px, 0, 0)`;
        npStage.style.opacity = '0';
        if (dir < 0) safeInvoke('next_track');
        else safeInvoke('prev_track');
        if (npStage._resetTimer) clearTimeout(npStage._resetTimer);
        npStage._resetTimer = setTimeout(() => {
          npStage._resetTimer = 0;
          if (tracking) return;
          npStage.style.transition = 'none';
          npStage.style.transform = `translate3d(${-dir * 28}px, 0, 0)`;
          void npStage.offsetWidth;
          npStage.style.transition = 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease';
          npStage.style.transform = '';
          npStage.style.opacity = '';
        }, 145);
      } else if (npStage) {
        npStage.style.transition = 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.18s ease';
        npStage.style.transform = '';
        npStage.style.opacity = '';
      }

      if (axis === 'y' && dy > 92) {
        toggleNowPlaying(false);
      } else {
        vkxNp.style.transition = 'transform 0.26s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.26s';
        vkxNp.style.transform = '';
      }
    };

    vkxNp.addEventListener('touchend', endNp, { passive: true });
    vkxNp.addEventListener('touchcancel', endNp, { passive: true });
  }
}

// Android Hardware Back Button Handler
window.__scoutdeckHandleBack = function () {
  if (trackActionSheet && !trackActionSheet.classList.contains('hidden')) {
    closeSheets();
    return true;
  }
  if (npOptionsSheet && !npOptionsSheet.classList.contains('hidden')) {
    closeSheets();
    return true;
  }
  for (const m of [eqModal, vkModal, ytModal, downloadsModal]) {
    if (m && !m.classList.contains('hidden')) {
      m.classList.add('hidden');
      return true;
    }
  }
  if (vkxNp?.classList.contains('open')) {
    toggleNowPlaying(false);
    return true;
  }
  if (typeof currentPlaylistBackFn === 'function') {
    const fn = currentPlaylistBackFn;
    currentPlaylistBackFn = null;
    fn();
    return true;
  }
  if (currentView !== 'home') {
    switchView('home');
    return true;
  }
  return false;
};

// Tauri Event Listeners
listen('player-state', (e) => applySnapshot(e.payload));

listen('player-pos', (e) => {
  if (!playerSnapshot) return;
  playerSnapshot.position = e.payload.position;
  if (e.payload.duration > 0) playerSnapshot.duration = e.payload.duration;
  if (!isSeeking) {
    const dur = playerSnapshot.duration || playerSnapshot.current_track?.duration || 0;
    if (seekSlider) {
      seekSlider.max = dur > 0 ? dur : 100;
      seekSlider.value = playerSnapshot.position || 0;
      setSliderFill(seekSlider);
    }
    if (timeCurrentEl) timeCurrentEl.textContent = fmtTime(playerSnapshot.position);
    if (timeTotalEl) timeTotalEl.textContent = fmtTime(dur);
  }
  syncLyricsHighlight(playerSnapshot.position || 0);
});

listen('player-error', (e) => {
  const msg = e.payload?.message || e.payload || 'Не удалось воспроизвести трек';
  showToast('Ошибка потока: ' + msg);
});

listen('track-cached', (e) => {
  const { id, cached } = e.payload || {};
  if (!id) return;
  if (cached) cachedTrackIds.add(id);
  else cachedTrackIds.delete(id);

  document.querySelectorAll('.vkx-track-row').forEach((row) => {
    if (row.dataset.trackId !== String(id)) return;
    const sub = row.querySelector('.vkx-track-sub');
    if (!sub) return;
    const existing = sub.querySelector('.vkx-track-cached');
    if (cached && !existing) {
      const span = document.createElement('span');
      span.className = 'vkx-track-cached';
      span.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>';
      sub.appendChild(span);
    } else if (!cached && existing) {
      existing.remove();
    }
  });
  if (currentView === 'offline' && !cached) renderOffline();
});

listen('download-queue-state', (e) => renderDownloadQueue(e.payload));

listen('vk-auth-changed', (e) => {
  homeCache = null;
  updateAuthChips(Boolean(e.payload), undefined);
  showToast(e.payload ? 'Вход в VK выполнен' : 'Вы вышли из VK');
  if (currentView === 'home') renderHome(true);
  else if (currentView === 'library') renderLibrary(true);
  else if (currentView === 'playlists') renderPlaylists();
  else if (currentView === 'settings') renderSettings();
});

listen('yt-auth-changed', (e) => {
  homeCache = null;
  updateAuthChips(undefined, Boolean(e.payload));
  showToast(e.payload ? 'Вход в YouTube Music выполнен' : 'Вы вышли из YouTube Music');
  if (currentView === 'home') renderHome(true);
  else if (currentView === 'library') renderLibrary(true);
  else if (currentView === 'playlists') renderPlaylists();
  else if (currentView === 'settings') renderSettings();
});

// OTA Updates
listen('ota-progress', (event) => {
  const p = event.payload;
  if (!p) return;
  const statusEl = document.getElementById('settings-ota-status');
  if (statusEl) {
    statusEl.textContent = p.message;
    statusEl.style.color = p.stage === 'error' ? 'var(--danger)' : 'var(--accent)';
  }
  if (activeOtaBtn) activeOtaBtn.textContent = p.message;
});

async function runAutoInstallUpdate(btnEl, defaultText) {
  if (!latestUpdateInfo) return;
  if (latestUpdateInfo.can_auto_install && latestUpdateInfo.download_url) {
    activeOtaBtn = btnEl || null;
    if (btnEl) {
      btnEl.disabled = true;
      btnEl.textContent = 'Подготовка...';
    }
    try {
      await invoke('install_update', { downloadUrl: latestUpdateInfo.download_url });
    } catch (err) {
      showToast('Ошибка обновления: ' + err);
      if (btnEl) {
        btnEl.disabled = false;
        btnEl.textContent = defaultText;
      }
    } finally {
      activeOtaBtn = null;
    }
  } else if (latestUpdateInfo.html_url) {
    invoke('open_external_url', { url: latestUpdateInfo.html_url }).catch(() => {
      window.open(latestUpdateInfo.html_url, '_blank');
    });
  }
}

async function checkForUpdates(manual = false) {
  const statusEl = document.getElementById('settings-ota-status');
  const settingsBtn = document.getElementById('btn-check-ota');
  if (manual && statusEl) {
    statusEl.textContent = 'Проверка...';
    statusEl.style.color = 'var(--text-dim)';
  }
  if (manual && settingsBtn) {
    settingsBtn.disabled = true;
    settingsBtn.textContent = 'Проверка...';
  }
  try {
    const info = await invoke('check_for_update');
    latestUpdateInfo = info;
    if (statusEl) {
      statusEl.style.color = 'var(--text-dim)';
      statusEl.textContent = info.has_update
        ? `Доступна v${info.latest_version} (текущая v${info.current_version})`
        : `Актуальная версия v${info.current_version}`;
    }
    if (settingsBtn) {
      settingsBtn.disabled = false;
      if (info.has_update) {
        settingsBtn.className = 'vkx-btn-primary vkx-btn-sm';
        settingsBtn.textContent = `Обновить v${info.latest_version}`;
        settingsBtn.onclick = () => runAutoInstallUpdate(settingsBtn, settingsBtn.textContent);
      } else {
        settingsBtn.className = 'vkx-btn-secondary vkx-btn-sm';
        settingsBtn.textContent = 'Проверить';
        settingsBtn.onclick = () => checkForUpdates(true);
      }
    }
    if (info.has_update) {
      const banner = document.getElementById('ota-banner');
      const text = document.getElementById('ota-banner-text');
      const btn = document.getElementById('btn-ota-install');
      if (text) text.textContent = `Обновление ScoutDeck v${info.latest_version}`;
      if (btn) btn.textContent = info.can_auto_install ? 'Обновить' : 'Скачать';
      banner?.classList.remove('hidden');
      if (manual) showToast(`Доступна версия v${info.latest_version}`);
    } else if (manual) {
      showToast(`Установлена последняя версия v${info.current_version}`);
    }
  } catch (err) {
    if (settingsBtn) {
      settingsBtn.disabled = false;
      settingsBtn.textContent = 'Проверить';
    }
    if (statusEl) {
      statusEl.textContent = `Ошибка: ${err}`;
      statusEl.style.color = 'var(--danger)';
    }
    if (manual) showToast('Ошибка проверки обновлений: ' + err);
  }
}

document.getElementById('btn-ota-dismiss')?.addEventListener('click', () => {
  document.getElementById('ota-banner')?.classList.add('hidden');
});
document.getElementById('btn-ota-install')?.addEventListener('click', () => {
  runAutoInstallUpdate(document.getElementById('btn-ota-install'), 'Обновить');
});

// Init
(async () => {
  initGestures();
  appConfig = await invoke('get_config').catch(() => null);
  if (appConfig) {
    if (!localStorage.getItem('vkx_v2_migrated')) {
      localStorage.setItem('vkx_v2_migrated', '1');
      let dirty = false;
      if (!appConfig.theme) { appConfig.theme = 'obsidian'; dirty = true; }
      if (!appConfig.accent_color) { appConfig.accent_color = '#4e8cff'; dirty = true; }
      if (!appConfig.deck_visual) { appConfig.deck_visual = 'cover'; dirty = true; }
      if (dirty) {
        await invoke('save_app_config', { newCfg: appConfig }).catch(() => {});
      }
    }
    applyTheme(appConfig.theme, appConfig.accent_color);
  } else {
    applyTheme('obsidian', '#4e8cff');
  }

  // Re-sync player state after Android backgrounding / screen lock
  const resyncAfterResume = async () => {
    if (document.hidden) return;
    isSeeking = false;
    const fresh = await invoke('get_snapshot').catch(() => null);
    if (fresh) applySnapshot(fresh);
  };
  document.addEventListener('visibilitychange', resyncAfterResume);
  window.addEventListener('pageshow', resyncAfterResume);

  const snap = await invoke('get_snapshot').catch(() => null);
  if (snap) applySnapshot(snap);

  renderHome();
  setTimeout(() => checkForUpdates(false), 4000);
})();
