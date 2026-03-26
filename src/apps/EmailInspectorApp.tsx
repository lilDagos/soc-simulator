import { useState, useEffect } from 'react';
import { ThemeConfig, Scenario } from '../types';

interface Props { t: ThemeConfig; scenario: Scenario; phishingRecords: any[]; }

export default function EmailInspectorApp({ t, scenario, phishingRecords }: Props) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const emails = phishingRecords.slice(0, 12).map((r, i) => ({
    id: r.id || i,
    from: `noreply@${new URL(r.testo_email).hostname}`,
    subject: `Urgent: Verify your ${r.segnali_allarme?.[0]?.replace('Target falsificato: ', '') || 'Account'} account`,
    date: r.data_segnalazione || '2024-10-26',
    url: r.testo_email,
    target: r.segnali_allarme?.[0]?.replace('Target falsificato: ', '') || 'Unknown',
    verified: r.tipo === 'Phishing verificato',
  }));

  const selected = selectedIdx !== null ? emails[selectedIdx] : null;

  return (
    <div className={`h-full flex font-mono text-xs ${t.primary}`}>
      {/* Inbox sidebar */}
      <div className={`w-2/5 border-r ${t.border} flex flex-col`}>
        <div className={`p-2 border-b ${t.border} font-bold text-sm ${t.primaryBright} flex items-center gap-2`}>
          <span>📧</span> Inbox ({emails.length})
        </div>
        <div className="flex-1 overflow-auto">
          {emails.map((email, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedIdx(idx)}
              className={`w-full text-left p-2 border-b ${t.border} hover:bg-white/5 transition-colors cursor-pointer ${
                selectedIdx === idx ? 'bg-white/10' : ''
              }`}
            >
              <div className="flex items-center justify-between mb-0.5">
                <span className={`font-bold truncate ${t.primaryBright} text-[11px]`}>{email.from}</span>
                <span className="text-red-400 text-[9px] font-bold ml-1 shrink-0">⚠ SOSPETTO</span>
              </div>
              <div className={`truncate ${t.primaryDim} text-[10px]`}>{email.subject}</div>
            </button>
          ))}
          {emails.length === 0 && (
            <div className={`text-center py-8 ${t.primaryDim}`}>Nessuna email di phishing nel database per questo scenario.</div>
          )}
        </div>
      </div>

      {/* Email detail */}
      <div className="flex-1 flex flex-col p-3 overflow-auto">
        {selected ? (
          <>
            <div className={`mb-3 pb-3 border-b ${t.border}`}>
              <h3 className={`font-bold text-sm ${t.primaryBright} mb-2`}>{selected.subject}</h3>
              <div className="space-y-1">
                <div><span className={`${t.primaryDim}`}>Da:</span> <span className="text-red-400 font-bold">{selected.from}</span></div>
                <div><span className={`${t.primaryDim}`}>Data:</span> {selected.date}</div>
                <div><span className={`${t.primaryDim}`}>Target Brand:</span> <span className={`font-bold ${t.primaryBright}`}>{selected.target}</span></div>
                <div><span className={`${t.primaryDim}`}>Stato:</span> <span className="text-red-400 font-bold">{selected.verified ? '✓ PHISHING VERIFICATO' : '⚡ SOTTO ANALISI'}</span></div>
              </div>
            </div>
            <div className={`mb-3 p-3 rounded border ${t.border} bg-white/[0.02]`}>
              <p className={`${t.primaryDim} mb-2 text-[10px] uppercase tracking-wider`}>Corpo del messaggio:</p>
              <p className="mb-3">
                Gentile utente, il tuo account <strong className={t.primaryBright}>{selected.target}</strong> necessita di una verifica immediata.
                Clicca sul link sottostante per confermare la tua identità e prevenire la sospensione del servizio.
              </p>
              <div className={`p-2 rounded border border-red-500/30 bg-red-500/5`}>
                <span className={`text-[10px] uppercase tracking-wider text-red-400 block mb-1`}>⚠ Link Sospetto Estratto:</span>
                <span className="underline decoration-1 text-red-400 break-all font-bold">{selected.url}</span>
              </div>
            </div>
            <div className={`p-2 rounded border ${t.border} bg-yellow-500/5`}>
              <span className="text-yellow-400 font-bold text-[10px] uppercase">Analisi Automatica:</span>
              <ul className={`mt-1 space-y-0.5 ${t.primaryDim}`}>
                <li>• Il dominio <strong className="text-red-400">{new URL(selected.url).hostname}</strong> non corrisponde al brand ufficiale "{selected.target}"</li>
                <li>• L'email utilizza tattiche di urgenza ("verifica immediata", "sospensione")</li>
                <li>• Header SPF/DKIM: <span className="text-red-400 font-bold">FAIL</span></li>
              </ul>
            </div>
          </>
        ) : (
          <div className={`flex-1 flex items-center justify-center ${t.primaryDim}`}>
            Seleziona un'email dalla lista per visualizzarla.
          </div>
        )}
      </div>
    </div>
  );
}
