import { formatMoney, formatNumber } from './data.js';
import { openCandidateDetail, openPacDetail } from './detail.js';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export function renderDashboard(dataset) {
  const { summary, pacs, candidates } = dataset;
  const metrics = summary.metrics;

  document.getElementById('coverage-badge').textContent = summary.coverage;
  document.getElementById('coverage-note').textContent = summary.coverageNote;

  animateValue(document.getElementById('metric-total'), metrics.directTotal, true);
  animateValue(document.getElementById('metric-pacs'), metrics.pacCount, false);
  animateValue(document.getElementById('metric-candidates'), metrics.candidateCount, false);
  animateValue(document.getElementById('metric-transactions'), metrics.transactionCount, false);

  document.getElementById('metric-ie').textContent =
    `Independent expenditures in this subset: support ${formatMoney(metrics.ieSupportTotal)}, oppose ${formatMoney(metrics.ieOpposeTotal)}. Default totals are direct contributions only.`;

  renderRankList(
    document.getElementById('top-pacs'),
    pacs.slice(0, 10),
    (pac) => pac.name,
    (pac) => pac.total,
    (pac) => openPacDetail(pac)
  );
  renderRankList(
    document.getElementById('top-candidates'),
    candidates.slice(0, 10),
    (candidate) => `${candidate.name} · ${candidate.party || '—'} · ${candidate.state || ''}`,
    (candidate) => candidate.total,
    (candidate) => openCandidateDetail(candidate)
  );

  renderPartySplit(metrics.partySplit);
  renderMonthly(summary.monthly);

  document.getElementById('top-pacs').onclick = (event) => {
    const button = event.target.closest('[data-pac]');
    if (!button) return;
    const pac = pacs.find((item) => item.id === button.dataset.pac);
    if (pac) openPacDetail(pac);
  };
  document.getElementById('top-candidates').onclick = (event) => {
    const button = event.target.closest('[data-candidate]');
    if (!button) return;
    const candidate = candidates.find((item) => item.id === button.dataset.candidate);
    if (candidate) openCandidateDetail(candidate);
  };
}

function renderRankList(root, items, labelFn, valueFn, onOpen) {
  const max = Math.max(...items.map(valueFn), 1);
  root.innerHTML = items
    .map((item, index) => {
      const value = valueFn(item);
      const width = Math.max(4, (Math.abs(value) / max) * 100);
      const idAttr = item.recipientCount !== undefined ? `data-pac="${item.id}"` : `data-candidate="${item.id}"`;
      return `
        <li>
          <button type="button" class="rank-btn" ${idAttr}>
            <span class="rank-index">${String(index + 1).padStart(2, '0')}</span>
            <span class="rank-name">${escapeHtml(labelFn(item))}</span>
            <span class="rank-value">${formatMoney(value)}</span>
            <span class="rank-bar" style="width:${width}%"></span>
          </button>
        </li>
      `;
    })
    .join('');
  root.querySelectorAll('.rank-btn').forEach((button) => {
    button.addEventListener('click', () => {
      const pacId = button.dataset.pac;
      const candidateId = button.dataset.candidate;
      const item = items.find((entry) => entry.id === (pacId || candidateId));
      if (item) onOpen(item);
    });
  });
}

function renderPartySplit(split) {
  const total = Math.abs(split.D) + Math.abs(split.R) + Math.abs(split.other) || 1;
  const root = document.getElementById('party-split');
  root.innerHTML = ['D', 'R', 'other']
    .map((key) => {
      const label = key === 'D' ? 'Democratic' : key === 'R' ? 'Republican' : 'Other / unjoined';
      const value = split[key];
      const width = (Math.abs(value) / total) * 100;
      return `
        <div class="split-row">
          <span>${label}</span>
          <span>${formatMoney(value)}</span>
          <span class="split-bar split-${key}" style="width:${width}%"></span>
        </div>
      `;
    })
    .join('');
}

function renderMonthly(monthly) {
  const root = document.getElementById('monthly-chart');
  const max = Math.max(...monthly.map((item) => Math.abs(item.total)), 1);
  root.innerHTML = monthly
    .map((item) => {
      const height = Math.max(6, (Math.abs(item.total) / max) * 100);
      return `<div class="month-col" title="${item.month}: ${formatMoney(item.total)}"><span style="height:${height}%"></span><em>${item.month.slice(2)}</em></div>`;
    })
    .join('');
}

function animateValue(node, target, money) {
  if (!node) return;
  if (reduceMotion.matches) {
    node.textContent = money ? formatMoney(target) : formatNumber(target);
    return;
  }
  const start = performance.now();
  const duration = 900;
  function frame(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - (1 - t) ** 3;
    const current = target * eased;
    node.textContent = money ? formatMoney(current) : formatNumber(Math.round(current));
    if (t < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}
