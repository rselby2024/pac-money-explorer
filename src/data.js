const base = import.meta.env.BASE_URL;

async function loadJson(name) {
  const response = await fetch(`${base}data/${name}`);
  if (!response.ok) {
    throw new Error(`Failed to load ${name}: ${response.status}`);
  }
  return response.json();
}

export async function loadDataset() {
  const [summary, pacs, candidates, transactions, states] = await Promise.all([
    loadJson('summary.json'),
    loadJson('pacs.json'),
    loadJson('candidates.json'),
    loadJson('transactions.json'),
    loadJson('states.json'),
  ]);

  const pacById = new Map(pacs.map((pac) => [pac.id, pac]));
  const candidateById = new Map(candidates.map((candidate) => [candidate.id, candidate]));
  const rows = transactions.rows.map((row) => {
    const [date, pacId, candidateId, amount, transactionType, subId] = row;
    const pac = pacById.get(pacId);
    const candidate = candidateById.get(candidateId);
    return {
      date,
      pacId,
      pacName: pac?.name || pacId,
      candidateId,
      candidateName: candidate?.name || candidateId || 'Unjoined candidate',
      party: candidate?.party || '',
      office: candidate?.office || '',
      state: candidate?.state || '',
      amount,
      transactionType,
      subId,
    };
  });

  return { summary, pacs, candidates, candidateById, pacById, rows, states };
}

export function formatMoney(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value || 0);
}

export function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(value || 0);
}

export function partyBucket(code) {
  if (code === 'DEM' || code === 'DFL') return 'D';
  if (code === 'REP') return 'R';
  return 'other';
}
