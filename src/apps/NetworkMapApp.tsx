import { useState, useEffect } from 'react';
import { ThemeConfig, Scenario } from '../types';

interface Props { t: ThemeConfig; scenario: Scenario; }

interface NetworkNode {
  id: string;
  label: string;
  type: 'server' | 'workstation' | 'firewall' | 'router' | 'attacker';
  x: number;
  y: number;
  status: 'ok' | 'compromised' | 'warning' | 'offline';
}

interface NetworkLink {
  from: string;
  to: string;
  traffic: 'normal' | 'high' | 'blocked';
}

const NETWORK_BY_SCENARIO: Record<Scenario, { nodes: NetworkNode[]; links: NetworkLink[] }> = {
  Phishing: {
    nodes: [
      { id: 'fw', label: 'Firewall', type: 'firewall', x: 50, y: 50, status: 'ok' },
      { id: 'mail', label: 'Mail Server', type: 'server', x: 50, y: 25, status: 'warning' },
      { id: 'ws1', label: 'Workstation CEO', type: 'workstation', x: 80, y: 70, status: 'compromised' },
      { id: 'ws2', label: 'Workstation HR', type: 'workstation', x: 20, y: 70, status: 'ok' },
      { id: 'router', label: 'Edge Router', type: 'router', x: 50, y: 90, status: 'ok' },
      { id: 'atk', label: 'Attacker SMTP', type: 'attacker', x: 85, y: 15, status: 'compromised' },
    ],
    links: [
      { from: 'router', to: 'fw', traffic: 'normal' },
      { from: 'fw', to: 'mail', traffic: 'high' },
      { from: 'mail', to: 'ws1', traffic: 'high' },
      { from: 'mail', to: 'ws2', traffic: 'normal' },
      { from: 'atk', to: 'mail', traffic: 'high' },
    ]
  },
  DDoS: {
    nodes: [
      { id: 'fw', label: 'Firewall', type: 'firewall', x: 50, y: 50, status: 'warning' },
      { id: 'web', label: 'Web Server', type: 'server', x: 50, y: 25, status: 'compromised' },
      { id: 'db', label: 'Database', type: 'server', x: 25, y: 25, status: 'ok' },
      { id: 'router', label: 'Edge Router', type: 'router', x: 50, y: 85, status: 'warning' },
      { id: 'atk1', label: 'Botnet Node 1', type: 'attacker', x: 15, y: 90, status: 'compromised' },
      { id: 'atk2', label: 'Botnet Node 2', type: 'attacker', x: 85, y: 90, status: 'compromised' },
      { id: 'atk3', label: 'Botnet Node 3', type: 'attacker', x: 50, y: 95, status: 'compromised' },
    ],
    links: [
      { from: 'router', to: 'fw', traffic: 'high' },
      { from: 'fw', to: 'web', traffic: 'high' },
      { from: 'web', to: 'db', traffic: 'normal' },
      { from: 'atk1', to: 'router', traffic: 'high' },
      { from: 'atk2', to: 'router', traffic: 'high' },
      { from: 'atk3', to: 'router', traffic: 'high' },
    ]
  },
  Ransomware: {
    nodes: [
      { id: 'fw', label: 'Firewall', type: 'firewall', x: 50, y: 85, status: 'ok' },
      { id: 'fs', label: 'File Server FS01', type: 'server', x: 50, y: 25, status: 'compromised' },
      { id: 'ws1', label: 'WS Finance', type: 'workstation', x: 20, y: 50, status: 'compromised' },
      { id: 'ws2', label: 'WS Admin', type: 'workstation', x: 80, y: 50, status: 'ok' },
      { id: 'dc', label: 'Domain Controller', type: 'server', x: 50, y: 55, status: 'warning' },
      { id: 'atk', label: 'C2 Server', type: 'attacker', x: 85, y: 15, status: 'compromised' },
    ],
    links: [
      { from: 'fw', to: 'dc', traffic: 'normal' },
      { from: 'dc', to: 'fs', traffic: 'high' },
      { from: 'ws1', to: 'fs', traffic: 'high' },
      { from: 'ws2', to: 'dc', traffic: 'normal' },
      { from: 'atk', to: 'ws1', traffic: 'high' },
    ]
  },
  SQL_Injection: {
    nodes: [
      { id: 'fw', label: 'WAF', type: 'firewall', x: 50, y: 75, status: 'warning' },
      { id: 'web', label: 'Apache Web', type: 'server', x: 50, y: 50, status: 'warning' },
      { id: 'db', label: 'MySQL DB', type: 'server', x: 50, y: 25, status: 'compromised' },
      { id: 'router', label: 'Router', type: 'router', x: 50, y: 90, status: 'ok' },
      { id: 'atk', label: 'Attacker', type: 'attacker', x: 82, y: 85, status: 'compromised' },
    ],
    links: [
      { from: 'router', to: 'fw', traffic: 'normal' },
      { from: 'fw', to: 'web', traffic: 'high' },
      { from: 'web', to: 'db', traffic: 'high' },
      { from: 'atk', to: 'router', traffic: 'high' },
    ]
  },
  Social_Engineering: {
    nodes: [
      { id: 'fw', label: 'Firewall', type: 'firewall', x: 50, y: 85, status: 'ok' },
      { id: 'vpn', label: 'VPN Gateway', type: 'router', x: 50, y: 55, status: 'warning' },
      { id: 'ad', label: 'Active Directory', type: 'server', x: 50, y: 25, status: 'warning' },
      { id: 'ws1', label: 'WS Vittima', type: 'workstation', x: 20, y: 50, status: 'compromised' },
      { id: 'atk', label: 'Attacker (VPN)', type: 'attacker', x: 85, y: 55, status: 'compromised' },
    ],
    links: [
      { from: 'fw', to: 'vpn', traffic: 'normal' },
      { from: 'vpn', to: 'ad', traffic: 'high' },
      { from: 'ws1', to: 'ad', traffic: 'normal' },
      { from: 'atk', to: 'vpn', traffic: 'high' },
    ]
  }
};

const NODE_COLORS = { ok: '#22c55e', compromised: '#ef4444', warning: '#eab308', offline: '#6b7280' };
const NODE_ICONS = { server: '🖥️', workstation: '💻', firewall: '🛡️', router: '📡', attacker: '💀' };
const LINK_COLORS = { normal: '#374151', high: '#ef4444', blocked: '#6b7280' };

export default function NetworkMapApp({ t, scenario }: Props) {
  const data = NETWORK_BY_SCENARIO[scenario];
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    const i = setInterval(() => setPulse(p => !p), 1500);
    return () => clearInterval(i);
  }, []);

  return (
    <div className={`h-full flex flex-col p-3 font-mono text-xs ${t.primary}`}>
      <div className={`flex items-center gap-2 mb-3 pb-2 border-b ${t.border}`}>
        <span className="text-lg">🌐</span>
        <div>
          <span className={`font-bold text-sm ${t.primaryBright}`}>Network Topology — {scenario}</span>
          <span className={`block text-[10px] ${t.primaryDim}`}>SOC Internal Network Monitor v2.1</span>
        </div>
      </div>

      {/* Legend */}
      <div className={`flex gap-4 mb-2 text-[10px] ${t.primaryDim} flex-wrap`}>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500 inline-block" /> OK</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-500 inline-block" /> Warning</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500 inline-block" /> Compromised</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500 inline-block animate-ping" style={{ animationDuration: '2s' }} /> High Traffic</span>
      </div>

      {/* Network SVG */}
      <div className="flex-1 relative border rounded-lg overflow-hidden" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
        <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          {/* Links */}
          {data.links.map((link, i) => {
            const from = data.nodes.find(n => n.id === link.from)!;
            const to = data.nodes.find(n => n.id === link.to)!;
            return (
              <line
                key={i}
                x1={from.x} y1={from.y} x2={to.x} y2={to.y}
                stroke={LINK_COLORS[link.traffic]}
                strokeWidth={link.traffic === 'high' ? 0.8 : 0.4}
                strokeDasharray={link.traffic === 'high' ? '2 1' : 'none'}
                opacity={link.traffic === 'high' ? (pulse ? 1 : 0.5) : 0.6}
              />
            );
          })}
          {/* Nodes */}
          {data.nodes.map(node => (
            <g key={node.id}>
              <circle
                cx={node.x} cy={node.y} r={3.5}
                fill={NODE_COLORS[node.status]}
                opacity={node.status === 'compromised' ? (pulse ? 1 : 0.5) : 0.9}
              />
              <text x={node.x} y={node.y - 5} textAnchor="middle" fill="white" fontSize="2.5" fontFamily="monospace" opacity={0.8}>
                {node.label}
              </text>
              <text x={node.x} y={node.y + 1.2} textAnchor="middle" fontSize="3.5">
                {NODE_ICONS[node.type]}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
