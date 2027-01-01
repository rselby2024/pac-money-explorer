import { startHero } from './hero.js';
import { initChrome } from './chrome.js';

const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let transitionId = 0;

startHero(document.getElementById('hero-canvas'));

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
  });

  tab.addEventListener('keydown', (event) => {
    const currentIndex = tabs.indexOf(tab);
    let nextIndex = currentIndex;

    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % tabs.length;
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = tabs.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    tabs[nextIndex].focus();
    activateTab(tabs[nextIndex]);
  });
});

initChrome({ activateTab });
