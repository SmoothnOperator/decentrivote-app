import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { X, Search, ShieldCheck, CheckCircle2, AlertTriangle } from 'lucide-react';
import { verifyReceiptInLedger } from '../utils/security';

export default function VerificationModal({ isOpen, onClose, initialReceipt, receiptLedger }) {
  const [receiptInput, setReceiptInput] = useState('');
  const [auditResult, setAuditResult] = useState(null);
  const [isAuditing, setIsAuditing] = useState(false);
  const auditTimerRef = useRef(null);

  const runAudit = useCallback((hashToVerify) => {
    const targetHash = (hashToVerify ?? receiptInput).trim();
    if (!targetHash) return;

    if (auditTimerRef.current) {
      clearTimeout(auditTimerRef.current);
    }
    setIsAuditing(true);

    auditTimerRef.current = setTimeout(() => {
      auditTimerRef.current = null;
      setAuditResult(verifyReceiptInLedger(targetHash, receiptLedger));
      setIsAuditing(false);
    }, 800);
  }, [receiptInput, receiptLedger]);

  useEffect(() => {
    return () => {
      if (auditTimerRef.current) {
        clearTimeout(auditTimerRef.current);
        auditTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      if (initialReceipt) {
        setReceiptInput(initialReceipt);
        runAudit(initialReceipt);
      } else {
        setReceiptInput('');
        setAuditResult(null);
      }
    } else if (auditTimerRef.current) {
      clearTimeout(auditTimerRef.current);
      auditTimerRef.current = null;
      setIsAuditing(false);
    }
  }, [isOpen, initialReceipt]);

  if (!isOpen) return null;

  const handleFormSubmit = (e) => {
    e.preventDefault();
    runAudit(receiptInput);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="glass-panel rounded-3xl max-w-lg w-full border border-violet-500/30 overflow-hidden shadow-2xl shadow-violet-950/50"
      >
        {/* HEADER */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/30 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-violet-400" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-lg text-white">Cryptographic Receipt Auditor</h3>
              <p className="text-xs font-mono text-slate-400">Zero-Knowledge Ballot Inclusion Verifier</p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close verification modal" className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* BODY */}
        <div className="p-6 flex flex-col gap-5">
          <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
            <div>
              <label className="text-xs font-mono text-slate-300 block mb-1">Voter Receipt Hash</label>
              <div className="relative">
                <input
                  type="text"
                  value={receiptInput}
                  onChange={(e) => setReceiptInput(e.target.value)}
                  placeholder="Paste your receipt hash (e.g. 0xrcpt_...)"
                  className="w-full pl-4 pr-10 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-xs focus:border-violet-400 outline-none"
                  required
                />
                <button type="submit" aria-label="Search receipt hash" className="absolute right-2 top-2 p-1.5 rounded-lg bg-violet-500 text-white hover:bg-violet-600 cursor-pointer">
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isAuditing}
              className="w-full py-3 rounded-xl font-heading font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-blue-600 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-violet-500/20 disabled:opacity-50"
            >
              {isAuditing ? <span>Auditing Ledger Block History...</span> : <span>Verify Receipt Inclusion</span>}
            </button>
          </form>

          {auditResult && (
            <div className={`p-4 rounded-2xl border ${auditResult.verified ? 'bg-emerald-950/20 border-emerald-500/40' : 'bg-rose-950/20 border-rose-500/40'}`}>
              {auditResult.verified ? (
                <div className="flex flex-col gap-3 font-mono text-xs">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>RECEIPT VERIFIED ON BLOCKCHAIN LEDGER</span>
                  </div>

                  <div className="space-y-1.5 text-slate-300 pt-2 border-t border-emerald-500/20">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Block Index:</span>
                      <strong className="text-cyan-400">#{auditResult.blockIndex}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Validator Node:</span>
                      <span>{auditResult.validator}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Timestamp:</span>
                      <span>{auditResult.timestamp}</span>
                    </div>
                    <div className="truncate">
                      <span className="text-slate-400 block">Merkle Root:</span>
                      <code className="text-[10px] text-violet-300">{auditResult.merkleRoot}</code>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 text-rose-400 text-xs font-mono">
                  <AlertTriangle className="w-5 h-5 shrink-0" />
                  <span>{auditResult.message}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
