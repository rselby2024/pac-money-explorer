import { formatMoney, formatNumber } from './data.js';

const panel = document.getElementById('detail-panel');
const body = document.getElementById('detail-body');
const closeBtn = document.getElementById('detail-close');

export function initDetail() {
  closeBtn?.addEventListener('click', closeDetail);
  panel?.addEventListener('click', (event) => {
    if (event.target === panel) closeDetail();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && panel && !panel.hidden) closeDetail();
  });
}

export function closeDetail() {
  if (!panel) return;
  panel.hidden = true;
  document.body.classList.remove('detail-open');
}

function open() {
  panel.hidden = false;
  document.body.classList.add('detail-open');
  closeBtn?.focus();
}

export function openPacDetail(pac) {
  body.innerHTML = `
    <p class="eyebrow">PAC detail</p>
    <h2>${escapeHtml(pac.name)}</h2>
    <p class="detail-id">${pac.id}</p>
    <dl class="detail-grid">
      <div><dt>Direct total</dt><dd>${formatMoney(pac.total)}</dd></div>
      <div><dt>Recipients</dt><dd>${formatNumber(pac.recipientCount)}</dd></div>
      <div><dt>Type</dt><dd>${escapeHtml(pac.typeLabel)}</dd></div>
      <div><dt>Designation</dt><dd>${escapeHtml(pac.designationLabel)}</dd></div>
      <div><dt>Connected organization</dt><dd>${escapeHtml(pac.connectedOrg || 'None reported')}</dd></div>
      <div><dt>Interest group</dt><dd>${escapeHtml(pac.orgTypeLabel || 'None reported')}</dd></div>
    </dl>
    <h3>Party split of direct contributions</h3>
    <p class="lede">Democratic ${formatMoney(pac.partySplit.D)} · Republican ${formatMoney(pac.partySplit.R)} · Other ${formatMoney(pac.partySplit.other)}</p>
    <h3>Independent expenditures in the included file</h3>
    <p class="lede">Support ${formatMoney(pac.ieSupport)} · Oppose ${formatMoney(pac.ieOppose)}. These are labeled separately from direct contributions.</p>
    <h3>Top recipients</h3>
    <ol class="rank-list">
      ${pac.topRecipients.map((item) => `<li><button type="button" class="linkish" data-candidate="${item.id}">${escapeHtml(item.name)}</button><span>${formatMoney(item.total)}</span></li>`).join('')}
    </ol>
    <p><a href="${pac.fecUrl}" rel="noreferrer">View committee on FEC.gov</a></p>
  `;
  open();
}

export function openCandidateDetail(candidate) {
  body.innerHTML = `
    <p class="eyebrow">Candidate detail</p>
    <h2>${escapeHtml(candidate.name)}</h2>
    <p class="detail-id">${candidate.id}</p>
    <dl class="detail-grid">
      <div><dt>Received from included PACs</dt><dd>${formatMoney(candidate.total)}</dd></div>
      <div><dt>PAC count</dt><dd>${formatNumber(candidate.pacCount)}</dd></div>
      <div><dt>Party</dt><dd>${escapeHtml(candidate.party || 'Unreported')}</dd></div>
      <div><dt>Office</dt><dd>${escapeHtml(candidate.officeLabel || candidate.office)} ${escapeHtml(candidate.state || '')} ${escapeHtml(candidate.district || '')}</dd></div>
    </dl>
    <h3>Top contributing PACs</h3>
    <ol class="rank-list">
      ${candidate.topPacs.map((item) => `<li><button type="button" class="linkish" data-pac="${item.id}">${escapeHtml(item.name)}</button><span>${formatMoney(item.total)}</span></li>`).join('')}
    </ol>
    <p><a href="${candidate.fecUrl}" rel="noreferrer">View candidate on FEC.gov</a></p>
  `;
  open();
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
