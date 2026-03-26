import { useState, useEffect, useRef } from 'react';
import { ThemeConfig, Scenario } from '../types';

interface Props { t: ThemeConfig; scenario: Scenario; }

const SCAN_FILES_BY_SCENARIO: Record<Scenario, { name: string; status: 'clean' | 'infected' | 'suspicious' }[]> = {
  Phishing: [
    { name: '/var/mail/inbox/msg_00451.eml', status: 'infected' },
    { name: '/var/mail/inbox/msg_00452.eml', status: 'clean' },
    { name: '/tmp/attachment_invoice.pdf.exe', status: 'infected' },
    { name: '/usr/share/outlook/templates/default.html', status: 'clean' },
    { name: '/home/user/Downloads/verify_account.html', status: 'suspicious' },
    { name: '/var/log/maillog', status: 'clean' },
    { name: '/etc/postfix/main.cf', status: 'clean' },
  ],
  DDoS: [
    { name: '/var/log/nginx/access.log', status: 'clean' },
    { name: '/tmp/.botnet_loader.sh', status: 'infected' },
    { name: '/usr/sbin/nginx', status: 'clean' },
    { name: '/etc/nginx/nginx.conf', status: 'clean' },
    { name: '/tmp/.syn_flood_agent', status: 'infected' },
    { name: '/var/run/nginx.pid', status: 'clean' },
  ],
  Ransomware: [
    { name: '/home/finance/Q3_Report.xlsx.locked', status: 'infected' },
    { name: '/home/finance/Budget_2024.docx.locked', status: 'infected' },
    { name: '/tmp/svchost_update.exe', status: 'infected' },
    { name: '/usr/bin/python3', status: 'clean' },
    { name: '/home/hr/contacts.csv', status: 'clean' },
    { name: '/var/log/syslog', status: 'suspicious' },
    { name: '/home/finance/READ_ME.txt', status: 'infected' },
  ],
  SQL_Injection: [
    { name: '/var/www/html/index.php', status: 'suspicious' },
    { name: '/var/www/html/login.php', status: 'infected' },
    { name: '/var/log/apache2/access.log', status: 'clean' },
    { name: '/tmp/sqlmap_payload.txt', status: 'infected' },
    { name: '/etc/mysql/my.cnf', status: 'clean' },
    { name: '/var/www/html/config.php', status: 'suspicious' },
  ],
  Social_Engineering: [
    { name: '/var/log/auth.log', status: 'suspicious' },
    { name: '/etc/passwd', status: 'clean' },
    { name: '/home/admin/.ssh/authorized_keys', status: 'suspicious' },
    { name: '/tmp/.keylogger_dump', status: 'infected' },
    { name: '/usr/bin/ssh', status: 'clean' },
    { name: '/var/log/syslog', status: 'clean' },
  ],
};

export default function AntiVirusApp({ t, scenario }: Props) {
  const [progress, setProgress] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [scannedFiles, setScannedFiles] = useState<typeof SCAN_FILES_BY_SCENARIO.Phishing>([]);
  const files = SCAN_FILES_BY_SCENARIO[scenario];
  const intervalRef = useRef<any>(null);

  const startScan = () => {
    setScanning(true);
    setProgress(0);
    setScannedFiles([]);
    let idx = 0;
    intervalRef.current = setInterval(() => {
      if (idx < files.length) {
        setScannedFiles(prev => [...prev, files[idx]]);
        setProgress(Math.round(((idx + 1) / files.length) * 100));
        idx++;
      } else {
        clearInterval(intervalRef.current);
        setScanning(false);
      }
    }, 800);
  };

  useEffect(() => {
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  const infected = scannedFiles.filter(f => f.status === 'infected').length;
  const suspicious = scannedFiles.filter(f => f.status === 'suspicious').length;

  return (
    <div className={`h-full flex flex-col p-3 font-mono text-xs ${t.primary}`}>
      {/* Header */}
      <div className={`flex items-center justify-between mb-3 pb-2 border-b ${t.border}`}>
        <div className="flex items-center gap-2">
          <span className="text-lg">🛡️</span>
          <div>
            <span className={`font-bold text-sm ${t.primaryBright}`}>ClamAV Scanner</span>
            <span className={`block text-[10px] ${t.primaryDim}`}>v4.2.1 — Realtime Protection Active</span>
          </div>
        </div>
        <button
          onClick={startScan}
          disabled={scanning}
          className={`px-3 py-1 rounded text-xs font-bold border ${t.borderFocus} ${t.primaryBright} cursor-pointer hover:bg-white/5 disabled:opacity-40 transition-all`}
        >
          {scanning ? 'Scansione...' : 'Avvia Scansione'}
        </button>
      </div>

      {/* Progress Bar */}
      <div className={`h-4 rounded-full overflow-hidden border ${t.border} mb-3`}>
        <div
          className={`h-full ${progress === 100 && infected > 0 ? 'bg-red-500' : progress === 100 ? 'bg-green-500' : t.glow} transition-all duration-300 ${scanning ? 'progress-animated' : ''}`}
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className={`flex gap-4 mb-3 text-[10px] ${t.primaryDim}`}>
        <span>Progresso: {progress}%</span>
        <span>File analizzati: {scannedFiles.length}/{files.length}</span>
        {infected > 0 && <span className="text-red-400 font-bold">⚠ {infected} minacce trovate</span>}
        {suspicious > 0 && <span className="text-yellow-400 font-bold">⚡ {suspicious} sospetti</span>}
      </div>

      {/* File List */}
      <div className="flex-1 overflow-auto">
        {scannedFiles.map((file, idx) => (
          <div key={idx} className={`flex items-center gap-2 py-1 px-2 rounded mb-0.5 log-line-appear ${
            file.status === 'infected' ? 'bg-red-500/10' : file.status === 'suspicious' ? 'bg-yellow-500/10' : ''
          }`}>
            <span className={`w-2 h-2 rounded-full shrink-0 ${
              file.status === 'infected' ? 'bg-red-500' : file.status === 'suspicious' ? 'bg-yellow-500' : 'bg-green-500'
            }`} />
            <span className="truncate flex-1">{file.name}</span>
            <span className={`text-[10px] font-bold uppercase shrink-0 ${
              file.status === 'infected' ? 'text-red-400' : file.status === 'suspicious' ? 'text-yellow-400' : 'text-green-400'
            }`}>
              {file.status === 'infected' ? 'INFECTED' : file.status === 'suspicious' ? 'SUSPICIOUS' : 'CLEAN'}
            </span>
          </div>
        ))}
        {scannedFiles.length === 0 && !scanning && (
          <div className={`text-center py-8 ${t.primaryDim}`}>Premi "Avvia Scansione" per iniziare l'analisi dei file di sistema.</div>
        )}
      </div>
    </div>
  );
}
