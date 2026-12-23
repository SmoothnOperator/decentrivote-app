import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml, verifyReceiptInLedger, GENESIS_RECEIPTS } from '../src/utils/security.js';

test('escapeHtml escapes HTML special characters and handles nullish/primitive inputs', () => {
  assert.equal(
    escapeHtml(`<script>alert("xss" & 'probe')</script>`),
    '&lt;script&gt;alert(&quot;xss&quot; &amp; &#39;probe&#39;)&lt;/script&gt;'
  );
  assert.equal(escapeHtml(null), '');
  assert.equal(escapeHtml(undefined), '');
  assert.equal(escapeHtml(42), '42');
  assert.equal(escapeHtml('plain-text'), 'plain-text');
});

test('verifyReceiptInLedger verifies receipts from active receiptLedger', () => {
  const receiptHash = '0xrcpt_live_123456';
  const ledger = {
    [receiptHash]: {
      blockIndex: 892150,
      blockHash: '0xabc123',
      timestamp: 'Just now',
      merkleRoot: '0xmerkle999',
      candidate: { name: 'Dr. Ananya Deshmukh' }
    }
  };

  const result = verifyReceiptInLedger(`  ${receiptHash}  `, ledger);
  assert.equal(result.verified, true);
  assert.equal(result.status, 'CONFIRMED_ON_POS_BLOCKCHAIN');
  assert.equal(result.receiptHash, receiptHash);
  assert.equal(result.blockIndex, 892150);
  assert.equal(result.blockHash, '0xabc123');
  assert.equal(result.merkleRoot, '0xmerkle999');
  assert.equal(result.candidateName, 'Dr. Ananya Deshmukh');
});

test('verifyReceiptInLedger verifies known genesis receipts', () => {
  const genesisHash = Object.keys(GENESIS_RECEIPTS)[0];
  const expected = GENESIS_RECEIPTS[genesisHash];

  const result = verifyReceiptInLedger(genesisHash, {});
  assert.equal(result.verified, true);
  assert.equal(result.status, 'CONFIRMED_ON_POS_BLOCKCHAIN');
  assert.equal(result.blockIndex, expected.blockIndex);
  assert.equal(result.candidateName, expected.candidateName);
});

test('verifyReceiptInLedger rejects forged, arbitrary, empty, and prototype-property hashes', () => {
  for (const invalid of ['', '   ', null, undefined, 12345]) {
    const res = verifyReceiptInLedger(invalid, {});
    assert.equal(res.verified, false);
    assert.equal(res.status, 'INVALID_INPUT');
  }

  for (const forged of ['0xforged_deadbeef', '0x1234567890', 'toString', 'constructor', '__proto__']) {
    const res = verifyReceiptInLedger(forged, {});
    assert.equal(res.verified, false);
    assert.equal(res.status, 'NOT_FOUND');
  }
});
