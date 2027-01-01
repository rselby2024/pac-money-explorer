const NAV_KEY = 'pme-nav-collapsed';

const sections = [
  { id: 'dashboard', label: 'Dashboard', hint: 'National overview shell' },
  { id: 'network', label: 'Network', hint: 'PAC-to-candidate placeholder' },
  { id: 'map', label: 'Map', hint: 'State geography placeholder' },
  { id: 'transactions', label: 'Transactions', hint: 'Record explorer placeholder' },
  { id: 'methodology', label: 'Methodology', hint: 'Sources and scope' },
];

export function initChrome({ activateTab }) {
  const app = document.getElementById('app');
  const toggle = document.getElementById('nav-toggle');
  const palette = document.getElementById('command-palette');
  const paletteInput = document.getElementById('palette-input');
  const paletteList = document.getElementById('palette-list');
  const searchTrigger = document.getElementById('search-trigger');
  const hotkey = document.getElementById('search-hotkey');
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform);

  if (hotkey) hotkey.textContent = isMac ? '⌘ K' : 'Ctrl K';

  function setCollapsed(collapsed) {
    app.classList.toggle('nav-collapsed', collapsed);
    toggle.setAttribute('aria-expanded', String(!collapsed));
    toggle.setAttribute('aria-label', collapsed ? 'Expand navigation' : 'Collapse navigation');
    try {
      localStorage.setItem(NAV_KEY, collapsed ? '1' : '0');
    } catch {
      /* ignore quota / private mode */
    }
  }

  const stored = (() => {
    try {
      return localStorage.getItem(NAV_KEY);
    } catch {
      return null;
    }
  })();

  if (window.matchMedia('(max-width: 900px)').matches) {
    setCollapsed(true);
  } else if (stored === '1') {
    setCollapsed(true);
  }

  toggle.addEventListener('click', () => {
    setCollapsed(!app.classList.contains('nav-collapsed'));
  });

  function renderPalette(query = '') {
    const needle = query.trim().toLowerCase();
    const matches = sections.filter((section) =>
      `${section.label} ${section.hint}`.toLowerCase().includes(needle)
    );

    paletteList.innerHTML = '';

    if (!matches.length) {
      const empty = document.createElement('li');
      empty.className = 'palette-empty';
      empty.textContent = 'No matching sections';
      paletteList.append(empty);
      return;
    }

    matches.forEach((section, index) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'palette-item';
      button.role = 'option';
      button.dataset.tab = section.id;
      button.innerHTML = `<span>${section.label}</span><span>${section.hint}</span>`;
      if (index === 0) button.classList.add('is-active');
      button.addEventListener('click', () => choose(section.id));
      item.append(button);
      paletteList.append(item);
    });
  }

  function choose(tabId) {
    const tab = document.getElementById(`tab-${tabId}`);
    if (tab) activateTab(tab);
    palette.close();
    tab?.focus();
  }

  function openPalette() {
    renderPalette('');
    paletteInput.value = '';
    if (!palette.open) palette.showModal();
    paletteInput.focus();
  }

  searchTrigger.addEventListener('click', openPalette);

  paletteInput.addEventListener('input', () => {
    renderPalette(paletteInput.value);
  });

  palette.addEventListener('click', (event) => {
    if (event.target === palette) palette.close();
  });

  document.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if ((event.metaKey || event.ctrlKey) && key === 'k') {
      event.preventDefault();
      if (palette.open) palette.close();
      else openPalette();
      return;
    }

    if (!palette.open) return;

    const items = Array.from(paletteList.querySelectorAll('.palette-item'));
    const current = items.findIndex((item) => item.classList.contains('is-active'));

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!items.length) return;
      const delta = event.key === 'ArrowDown' ? 1 : -1;
      const next = (current + delta + items.length) % items.length;
      items.forEach((item, index) => item.classList.toggle('is-active', index === next));
      items[next].focus();
    } else if (event.key === 'Enter' && document.activeElement?.classList.contains('palette-item')) {
      event.preventDefault();
      choose(document.activeElement.dataset.tab);
    } else if (event.key === 'Enter' && document.activeElement === paletteInput) {
      event.preventDefault();
      const first = items[0];
      if (first) choose(first.dataset.tab);
    }
  });
}
