import { useState, useEffect, useRef } from 'react';
import { ThemeConfig, Scenario } from '../types';

interface Props { t: ThemeConfig; scenario: Scenario; }

const LOG_TEMPLATES: Record<Scenario, string[]> = {
  Phishing: [
    '[INFO] postfix/smtpd: connect from unknown[185.151.30.12]',
    '[WARN] soc-engine[882]: [MATCH] Pattern "Google_Account_Verify" identified in HTML body',
    '[INFO] postfix/cleanup: message-id=<202310261420.x9EEM6q004521@mail.external_ip>',
    '[ALERT] soc-engine[882]: Phishing attempt targeting ceo@local. Source IP: 185.151.30.12',
    '[INFO] postfix/local: to=<ceo@local>, relay=local, status=sent (delivered to mailbox)',
    '[WARN] soc-engine[882]: URL_EXTRACT Found: http://alexanderperfumery.com/admin/mani/LL1.php',
    '[ERROR] soc-engine[882]: [THREAT_INTEL] Domain alexanderperfumery.com flagged: Compromised_CMS',
    '[INFO] amavis: Message-ID: <4F3D12A1B> Passed CLEAN',
    '[WARN] spamd: result: Y 15 - BAYES_99,HTML_MESSAGE,uri=alexanderperfumery.com',
  ],
  DDoS: [
    '[WARN] kernel: [422.1021] INBOUND_REJECT IN=eth0 SRC=192.168.1.100 DST=10.0.0.5 PROTO=TCP SPT=54212 DPT=80 FLAGS=SYN',
    '[ERROR] nginx: worker_connections are not enough while connecting to upstream',
    '[WARN] kernel: nf_conntrack: table full, dropping packet',
    '[INFO] systemd: CPU load average: 14.5 12.1 9.8',
    '[ERROR] nginx: 502 Bad Gateway — upstream timed out (110: Connection timed out)',
    '[WARN] iptables: SYN flood detected from subnet 185.0.0.0/8',
    '[INFO] netstat: 45,000 SYN_RECV connections on port 80',
    '[ERROR] OOM killer invoked: nginx (pid 4521) out of memory',
    '[WARN] BGP: route flap detected on AS65001',
  ],
  Ransomware: [
    '[ERROR] sysmon: EventID 1: Process Create: svchost_update.exe (pid: 8812)',
    '[WARN] fs-monitor: File /home/finance/Q3_Report.xlsx renamed to Q3_Report.xlsx.locked',
    '[ERROR] vssadmin.exe: Delete Shadows /All /Quiet (executed by pid 8812)',
    '[WARN] smbd: unusual SMB traffic spike detected on SHARE=Finance$',
    '[ALERT] EDR: Behavioral detection — mass file encryption in /home/finance/',
    '[INFO] syslog: READ_ME.txt created in 145 directories',
    '[ERROR] fs-monitor: 12,450 files modified in last 60 seconds',
    '[WARN] network: Outbound connection to 45.77.XX.XX:443 (known C2)',
    '[ALERT] EDR: Ransomware signature match: Lockbit 3.0',
  ],
  SQL_Injection: [
    '[WARN] modsecurity: Rule 942100 triggered by 172.16.4.22 — Pattern: UNION SELECT',
    '[INFO] apache: 172.16.4.22 "GET /api/users?id=1\' UNION SELECT 1,username,password FROM accounts-- HTTP/1.1" 200',
    '[ERROR] mysql: Slow query: SELECT * FROM sessions WHERE token = \'admin\' OR 1=1',
    '[WARN] WAF: Action PASS on rule 942100 — rule in detection-only mode',
    '[INFO] apache: 172.16.4.22 "POST /login" 302 — suspicious payload in body',
    '[ALERT] IDS: SQL injection attempt from 172.16.4.22 targeting /api/users',
    '[ERROR] mysql: 15412 rows returned from accounts table (anomalous)',
    '[WARN] modsecurity: Multiple rule hits from single IP in 30s window',
  ],
  Social_Engineering: [
    '[INFO] AD: EventID 4624: Successful Logon for user C.Finance from 88.14.XX.XX',
    '[WARN] VPN-GW-01: New session for C.Finance from unrecognized WAN IP',
    '[INFO] AD: EventID 4672: Special privileges assigned to logon — C.Finance',
    '[ALERT] SIEM: User C.Finance reported phone interaction with "fake IT support"',
    '[WARN] AD: EventID 4768: Kerberos TGT requested for C.Finance from VPN-GW-01',
    '[ERROR] EDR: Remote desktop session initiated from 88.14.XX.XX to DC01',
    '[INFO] DNS: Lookup for teamviewer.com from 88.14.XX.XX',
    '[WARN] firewall: Unusual outbound traffic volume from C.Finance session',
  ]
};

export default function LogViewerApp({ t, scenario }: Props) {
  const [logs, setLogs] = useState<{ time: string; text: string }[]>([]);
  const [filter, setFilter] = useState('');
  const [streaming, setStreaming] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const templates = LOG_TEMPLATES[scenario];

  useEffect(() => {
    if (!streaming) return;
    const now = new Date();
    // Populate with initial batch
    const initial = templates.slice(0, 3).map((text, i) => ({
      time: new Date(now.getTime() - (3 - i) * 1000).toLocaleTimeString(),
      text
    }));
    setLogs(initial);

    let idx = 3;
    const interval = setInterval(() => {
      const logText = templates[idx % templates.length];
      setLogs(prev => [...prev, { time: new Date().toLocaleTimeString(), text: logText }]);
      idx++;
    }, 2500);
    return () => clearInterval(interval);
  }, [streaming, scenario]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const filteredLogs = filter
    ? logs.filter(l => l.text.toLowerCase().includes(filter.toLowerCase()))
    : logs;

  const getSeverityColor = (text: string) => {
    if (text.includes('[ERROR]') || text.includes('[ALERT]')) return 'text-red-400';
    if (text.includes('[WARN]')) return 'text-yellow-400';
    return 'text-green-400';
  };

  return (
    <div className={`h-full flex flex-col p-3 font-mono text-xs ${t.primary}`}>
      <div className={`flex items-center gap-2 mb-2 pb-2 border-b ${t.border}`}>
        <span className="text-lg">📋</span>
        <div className="flex-1">
          <span className={`font-bold text-sm ${t.primaryBright}`}>Log Viewer</span>
          <span className={`block text-[10px] ${t.primaryDim}`}>Real-time log stream — {scenario}</span>
        </div>
        <button
          onClick={() => setStreaming(!streaming)}
          className={`px-2 py-0.5 rounded text-[10px] font-bold border ${t.border} cursor-pointer hover:bg-white/5 ${streaming ? 'text-green-400' : 'text-red-400'}`}
        >
          {streaming ? '● LIVE' : '■ PAUSED'}
        </button>
      </div>

      {/* Filter */}
      <div className="mb-2">
        <input
          type="text"
          value={filter}
          onChange={e => setFilter(e.target.value)}
          placeholder="Filtra log (es. ERROR, WARN, IP...)"
          className={`w-full p-1.5 rounded border ${t.border} bg-transparent ${t.primary} text-xs outline-none focus:${t.borderFocus}`}
        />
      </div>

      {/* Log Stream */}
      <div ref={scrollRef} className="flex-1 overflow-auto space-y-0.5">
        {filteredLogs.map((log, idx) => (
          <div
            key={idx}
            className={`flex gap-2 py-0.5 px-1 rounded hover:bg-white/[0.03] log-line-appear ${getSeverityColor(log.text)}`}
          >
            <span className={`${t.primaryDim} shrink-0`}>{log.time}</span>
            <span className="break-all">{log.text}</span>
          </div>
        ))}
      </div>

      {/* Stats */}
      <div className={`mt-2 pt-2 border-t ${t.border} flex gap-4 text-[10px] ${t.primaryDim}`}>
        <span>Totale: {logs.length}</span>
        <span className="text-red-400">Errori: {logs.filter(l => l.text.includes('[ERROR]') || l.text.includes('[ALERT]')).length}</span>
        <span className="text-yellow-400">Warning: {logs.filter(l => l.text.includes('[WARN]')).length}</span>
        {filter && <span>Filtrati: {filteredLogs.length}</span>}
      </div>
    </div>
  );
}
