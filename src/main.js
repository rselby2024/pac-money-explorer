import { startHero } from './hero.js';
import { initChrome } from './chrome.js';
import { loadDataset } from './data.js';
import { renderDashboard } from './dashboard.js';
import { initDetail, openCandidateDetail, openPacDetail } from './detail.js';
import { initTransactions } from './transactions.js';

const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let transitionId = 0;
let dataset = null;

startHero(document.getElementById('hero-canvas'));
initDetail();

function showPanel(nextPanel) {
  panels.forEach((panel) => {
    const selected = panel === nextPanel;
    panel.classList.toggle('is-active', selected);
    panel.classList.remove('is-leaving', 'is-entering');
    panel.hidden = !selected;
  });
}

function activateTab(nextTab) {
  const target = nextTab.dataset.tab;
  const currentPanel = panels.find((panel) => panel.classList.contains('is-active') && !panel.hidden);
  const nextPanel = panels.find((panel) => panel.dataset.panel === target);

  tabs.forEach((tab) => {
    const selected = tab === nextTab;
    tab.classList.toggle('is-active', selected);
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });

  if (!nextPanel || currentPanel === nextPanel) return;

  const currentTransition = ++transitionId;

  if (reduceMotion.matches || !currentPanel) {
    showPanel(nextPanel);
    return;
  }

  currentPanel.classList.add('is-leaving');
  currentPanel.classList.remove('is-active');
  nextPanel.hidden = false;
  nextPanel.classList.add('is-entering');

  window.requestAnimationFrame(() => {
    if (currentTransition !== transitionId) return;
    nextPanel.classList.add('is-active');
    nextPanel.classList.remove('is-entering');
  });

  window.setTimeout(() => {
    if (currentTransition !== transitionId) return;
    showPanel(nextPanel);
  }, 320);
}

tabs.forEach((tab, index) => {
  tab.tabIndex = index === 0 ? 0 : -1;
  tab.addEventListener('click', () => {
    activateTab(tab);
    if (window.matchMedia('(max-width: 900px)').matches) {
      document.getElementById('app').classList.add('nav-collapsed');
      document.getElementById('nav-toggle').setAttribute('aria-expanded', 'false');
    }
  });
  tab.addEventListener('keydown', (event) => {
    const currentIndex = tabs.indexOf(tab);
    let nextIndex = currentIndex;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length;
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = tabs.length - 1;
    else return;
    event.preventDefault();
    tabs[nextIndex].focus();
    activateTab(tabs[nextIndex]);
  });
});

initChrome({
  activateTab,
  getDataset: () => dataset,
  openPacDetail,
  openCandidateDetail,
});

document.getElementById('detail-body').addEventListener('click', (event) => {
  if (!dataset) return;
  const pacBtn = event.target.closest('[data-pac]');
  const candBtn = event.target.closest('[data-candidate]');
  if (pacBtn) {
    const pac = dataset.pacById.get(pacBtn.dataset.pac);
    if (pac) openPacDetail(pac);
  }
  if (candBtn) {
    const candidate = dataset.candidateById.get(candBtn.dataset.candidate);
    if (candidate) openCandidateDetail(candidate);
  }
});

loadDataset()
  .then((loaded) => {
    dataset = loaded;
    renderDashboard(dataset);
    initTransactions(dataset);
    const dates = dataset.summary.fecFiles;
    document.getElementById('method-coverage').textContent = dataset.summary.coverage;
    document.getElementById('method-dates').textContent =
      `PAS2 file date ${dates.pas2.fileDate}. Committee master ${dates.committeeMaster.fileDate}. Candidate master ${dates.candidateMaster.fileDate}. Prepared ${dataset.summary.preparedAt}.`;
  })
  .catch((error) => {
    document.getElementById('coverage-badge').textContent = 'FEC data failed to load';
    document.getElementById('coverage-note').textContent = error.message;
  });
