export type Scenario = 'Phishing' | 'DDoS' | 'Ransomware' | 'SQL_Injection' | 'Social_Engineering';
export type Difficulty = 'Neofita' | 'Intermedio' | 'Esperto';
export type ThemeColor = 'green' | 'amber' | 'cyan' | 'bw' | 'wb';

export interface ThemeConfig {
  bgApp: string;
  bgHeader: string;
  prose: string;
  primary: string;
  primaryDim: string;
  primaryBright: string;
  borderFocus: string;
  border: string;
  glow: string;
  selection: string;
}

export const THEMES: Record<ThemeColor, ThemeConfig> = {
  green: {
    bgApp: "bg-[#050505]", bgHeader: "bg-[#0A0A0A]", prose: "prose-invert",
    primary: "text-green-500", primaryDim: "text-green-600", primaryBright: "text-green-400",
    borderFocus: "border-green-500", border: "border-green-900/50", glow: "bg-green-500",
    selection: "selection:bg-green-500/30 selection:text-green-200"
  },
  amber: {
    bgApp: "bg-[#050505]", bgHeader: "bg-[#0A0A0A]", prose: "prose-invert",
    primary: "text-amber-500", primaryDim: "text-amber-600", primaryBright: "text-amber-400",
    borderFocus: "border-amber-500", border: "border-amber-900/50", glow: "bg-amber-500",
    selection: "selection:bg-amber-500/30 selection:text-amber-200"
  },
  cyan: {
    bgApp: "bg-[#050505]", bgHeader: "bg-[#0A0A0A]", prose: "prose-invert",
    primary: "text-cyan-500", primaryDim: "text-cyan-600", primaryBright: "text-cyan-400",
    borderFocus: "border-cyan-500", border: "border-cyan-900/50", glow: "bg-cyan-500",
    selection: "selection:bg-cyan-500/30 selection:text-cyan-200"
  },
  bw: {
    bgApp: "bg-[#000000]", bgHeader: "bg-[#000000]", prose: "prose-invert",
    primary: "text-gray-300", primaryDim: "text-gray-500", primaryBright: "text-white",
    borderFocus: "border-gray-500", border: "border-gray-800", glow: "bg-white",
    selection: "selection:bg-white/30 selection:text-white"
  },
  wb: {
    bgApp: "bg-[#FFFFFF]", bgHeader: "bg-gray-100", prose: "",
    primary: "text-gray-800", primaryDim: "text-gray-500", primaryBright: "text-black",
    borderFocus: "border-gray-400", border: "border-gray-300", glow: "bg-black",
    selection: "selection:bg-black/20 selection:text-black"
  }
};

export const SCENARIO_INFO: Record<Scenario, { icon: string; name: string; description: string }> = {
  Phishing: {
    icon: '📧',
    name: 'Phishing',
    description: 'Analizza email sospette e identifica link fraudolenti. Impara a riconoscere i segnali di un tentativo di phishing.'
  },
  DDoS: {
    icon: '🌊',
    name: 'DDoS Attack',
    description: 'Gestisci un attacco DDoS volumetrico. Monitora il traffico di rete e implementa contromisure per proteggere i server.'
  },
  Ransomware: {
    icon: '🔒',
    name: 'Ransomware',
    description: 'Rispondi a un attacco ransomware in corso. Isola i sistemi infetti e proteggi i dati aziendali dalla cifratura.'
  },
  SQL_Injection: {
    icon: '💉',
    name: 'SQL Injection',
    description: 'Individua e blocca tentativi di SQL Injection. Analizza i log del WAF e proteggi il database da esfiltrazione dati.'
  },
  Social_Engineering: {
    icon: '🎭',
    name: 'Social Engineering',
    description: 'Affronta un attacco di ingegneria sociale. Un impostore ha ottenuto credenziali aziendali: neutralizza la minaccia.'
  }
};

export const DIFFICULTY_INFO: Record<Difficulty, { label: string; description: string; color: string }> = {
  Neofita: {
    label: 'L1 — Neofita',
    description: 'Lezione guidata e interattiva. Perfetta per chi muove i primi passi nel mondo della cybersecurity.',
    color: 'green'
  },
  Intermedio: {
    label: 'L2 — Intermedio',
    description: 'Simulazione tecnica concisa. Richiede conoscenze di base di reti e sistemi operativi.',
    color: 'amber'
  },
  Esperto: {
    label: 'L3 — Esperto',
    description: 'Solo log e terminale puro. Per professionisti che vivono nella command line.',
    color: 'red'
  }
};
