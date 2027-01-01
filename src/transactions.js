import { formatMoney } from './data.js';
import { openCandidateDetail, openPacDetail } from './detail.js';

const PAGE_SIZE = 40;

export function initTransactions(dataset) {
  const state = {
    query: '',
    party: '',
    state: '',
    office: '',
    min: '',
    max: '',
    from: '',
    to: '',
    sort: 'amount',
    dir: 'desc',
    page: 1,
  };

  const form = document.getElementById('tx-filters');
  form.addEventListener('input', () => {
    state.query = document.getElementById('tx-query').value;
    state.party = document.getElementById('tx-party').value;
    state.state = document.getElementById('tx-state').value;
    state.office = document.getElementById('tx-office').value;
    state.min = document.getElementById('tx-min').value;
    state.max = document.getElementById('tx-max').value;
    state.from = document.getElementById('tx-from').value;
    state.to = document.getElementById('tx-to').value;
    state.page = 1;
    render();
  });

  document.getElementById('tx-export').addEventListener('click', () => {
    exportCsv(filtered());
  });
  document.getElementById('tx-prev').addEventListener('click', () => {
    state.page = Math.max(1, state.page - 1);
    render();
  });
  document.getElementById('tx-next').addEventListener('click', () => {
    state.page += 1;
    render();
  });
  document.querySelectorAll('[data-sort]').forEach((button) => {
    button.addEventListener('click', () => {
      const key = button.dataset.sort;
      if (state.sort === key) state.dir = state.dir === 'asc' ? 'desc' : 'asc';
      else {
        state.sort = key;
        state.dir = key === 'amount' ? 'desc' : 'asc';
      }
      render();
    });
  });

  function filtered() {
    const needle = state.query.trim().toLowerCase();
    return dataset.rows.filter((row) => {
      if (needle && !`${row.pacName} ${row.candidateName} ${row.pacId} ${row.candidateId}`.toLowerCase().includes(needle)) {
        return false;
      }
      if (state.party && row.party !== state.party) return false;
      if (state.state && row.state !== state.state) return false;
      if (state.office && row.office !== state.office) return false;
      if (state.min && row.amount < Number(state.min)) return false;
      if (state.max && row.amount > Number(state.max)) return false;
      if (state.from && (!row.date || row.date < state.from)) return false;
      if (state.to && (!row.date || row.date > state.to)) return false;
      return true;
    });
  }

  function render() {
    const rows = filtered().sort((a, b) => {
      const left = a[state.sort] ?? '';
      const right = b[state.sort] ?? '';
      if (left < right) return state.dir === 'asc' ? -1 : 1;
      if (left > right) return state.dir === 'asc' ? 1 : -1;
      return 0;
    });
    const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    state.page = Math.min(state.page, pages);
    const start = (state.page - 1) * PAGE_SIZE;
    const pageRows = rows.slice(start, start + PAGE_SIZE);
    document.getElementById('tx-count').textContent = `${rows.length.toLocaleString()} matching records`;
    document.getElementById('tx-page').textContent = `Page ${state.page} of ${pages}`;
    document.getElementById('tx-body').innerHTML = pageRows
      .map(
        (row) => `
        <tr>
          <td>${row.date || '—'}</td>
          <td><button type="button" class="linkish" data-pac="${row.pacId}">${escapeHtml(row.pacName)}</button></td>
          <td><button type="button" class="linkish" data-candidate="${row.candidateId}">${escapeHtml(row.candidateName)}</button></td>
          <td>${escapeHtml(row.party || '—')}</td>
          <td>${escapeHtml(row.office || '—')}</td>
          <td>${escapeHtml(row.state || '—')}</td>
          <td class="num">${formatMoney(row.amount)}</td>
        </tr>`
      )
      .join('');
  }

  document.getElementById('tx-body').addEventListener('click', (event) => {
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

  const states = [...new Set(dataset.rows.map((row) => row.state).filter(Boolean))].sort();
  const parties = [...new Set(dataset.rows.map((row) => row.party).filter(Boolean))].sort();
  document.getElementById('tx-state').innerHTML = `<option value="">All states</option>${states.map((item) => `<option>${item}</option>`).join('')}`;
  document.getElementById('tx-party').innerHTML = `<option value="">All parties</option>${parties.map((item) => `<option>${item}</option>`).join('')}`;
  render();
}

function exportCsv(rows) {
  const header = ['date', 'pacId', 'pacName', 'candidateId', 'candidateName', 'party', 'office', 'state', 'amount', 'transactionType', 'subId'];
  const lines = [header.join(',')].concat(
    rows.map((row) => header.map((key) => csvCell(row[key])).join(','))
  );
  const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'pac-money-explorer-transactions.csv';
  link.click();
  URL.revokeObjectURL(url);
}

function csvCell(value) {
  const text = String(value ?? '');
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}
