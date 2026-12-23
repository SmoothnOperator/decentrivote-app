/**
 * Escapes HTML special characters to prevent XSS when interpolating
 * dynamic values into generated HTML documents.
 */
export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Known genesis/demo transactions sealed on the DecentriVote PoS ledger.
 */
export const GENESIS_RECEIPTS = {
  '0xrcpt_9a8b7c6d5e4f3a2b1c0d9e8f': {
    blockIndex: 892141,
    blockHash: '0x8f3b2a9c1e4f7d6e5c4b3a2f1e0d9c8b7a6f5e4d3c2b1a',
    validator: 'Node Alpha (Election Commission)',
    timestamp: 'Genesis Demo Block',
    merkleRoot: '0x4a9b2c1d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b',
    candidateName: 'Dr. Ananya Deshmukh'
  },
  '0xtx_9a8b7c6d5e4f3a2b1c0d': {
    blockIndex: 892141,
    blockHash: '0x8f3b2a9c1e4f7d6e5c4b3a2f1e0d9c8b7a6f5e4d3c2b1a',
    validator: 'Node Alpha (Election Commission)',
    timestamp: '1.2s ago',
    merkleRoot: '0x4a9b2c1d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b',
    candidateName: 'Dr. Ananya Deshmukh'
  },
  '0xtx_8b7c6d5e4f3a2b1c0d9e': {
    blockIndex: 892141,
    blockHash: '0x8f3b2a9c1e4f7d6e5c4b3a2f1e0d9c8b7a6f5e4d3c2b1a',
    validator: 'Node Alpha (Election Commission)',
    timestamp: '1.4s ago',
    merkleRoot: '0x4a9b2c1d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b',
    candidateName: 'Rohan Banerjee'
  },
  '0xtx_7c6d5e4f3a2b1c0d9e8f': {
    blockIndex: 892140,
    blockHash: '0x7e2a1b9c8d7e6f5a4b3c2d1e0f9a8b7c6d5e4f3a2b1c',
    validator: 'Node Beta (University Auditor)',
    timestamp: '2.4s ago',
    merkleRoot: '0x3b8a7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b',
    candidateName: 'Aarav Sharma'
  },
  '0xtx_6d5e4f3a2b1c0d9e8f7a': {
    blockIndex: 892139,
    blockHash: '0x6d1f0e9d8c7b6a5f4e3d2c1b0a9f8e7d6c5b4a3f2e1d',
    validator: 'Node Gamma (Civil Watchdog)',
    timestamp: '3.6s ago',
    merkleRoot: '0x2a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b',
    candidateName: 'Meera Iyer'
  }
};

/**
 * Verifies a receipt hash strictly against the active receiptLedger
 * and known genesis/demo transactions.
 */
export function verifyReceiptInLedger(hashToVerify, receiptLedger = {}) {
  const targetHash = typeof hashToVerify === 'string' ? hashToVerify.trim() : '';
  if (!targetHash) {
    return {
      verified: false,
      status: 'INVALID_INPUT',
      message: 'Please provide a receipt hash to verify.'
    };
  }

  const ledgerEntry =
    receiptLedger && Object.prototype.hasOwnProperty.call(receiptLedger, targetHash)
      ? receiptLedger[targetHash]
      : null;

  if (ledgerEntry) {
    return {
      verified: true,
      status: 'CONFIRMED_ON_POS_BLOCKCHAIN',
      receiptHash: targetHash,
      blockIndex: ledgerEntry.blockIndex,
      blockHash: ledgerEntry.blockHash,
      validator: 'Node Alpha (Election Commission)',
      timestamp: ledgerEntry.timestamp,
      merkleRoot: ledgerEntry.merkleRoot,
      candidateName: ledgerEntry.candidate?.name || 'Verified Sealed Candidate Ballot'
    };
  }

  const genesisEntry = Object.prototype.hasOwnProperty.call(GENESIS_RECEIPTS, targetHash)
    ? GENESIS_RECEIPTS[targetHash]
    : null;

  if (genesisEntry) {
    return {
      verified: true,
      status: 'CONFIRMED_ON_POS_BLOCKCHAIN',
      receiptHash: targetHash,
      blockIndex: genesisEntry.blockIndex,
      blockHash: genesisEntry.blockHash,
      validator: genesisEntry.validator,
      timestamp: genesisEntry.timestamp,
      merkleRoot: genesisEntry.merkleRoot,
      candidateName: genesisEntry.candidateName
    };
  }

  return {
    verified: false,
    status: 'NOT_FOUND',
    message: 'Receipt hash not found in ledger block history.'
  };
}
