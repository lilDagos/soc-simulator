import { useState, useEffect } from 'react';
import { Scenario, Difficulty, ThemeColor, THEMES } from './types';
import MainMenu from './MainMenu';
import Desktop from './Desktop';

const getInitialMessage = (scenario: Scenario, difficulty: Difficulty, phishingData?: any) => {
  const isNeofita = difficulty === 'Neofita';
  const isEsperto = difficulty === 'Esperto';

  switch (scenario) {
    case 'Phishing':
      if (phishingData) {
        let fakeBrand = phishingData.segnali_allarme[0].replace('Target falsificato: ', '');
        if (isNeofita) {
          return `Autenticazione Riuscita. BENVENUTO RECLUTA.\nOggi faremo una sessione di addestramento pratico sul **Phishing**.\n\nAbbiamo catturato in memoria una email. Si spaccia in modo falso per un comunicato ufficiale di **${fakeBrand}**.\nIl link contenuto all'interno dell'email punta però a questo indirizzo strano: [${phishingData.testo_email}](${phishingData.testo_email}).\n\nOsserva bene questo esatto indirizzo. Ti sembra legittimo per **${fakeBrand}**? Qual è secondo te uno dei metodi principali per riconoscere un **dominio fraudolento**?`;
        }
        if (isEsperto) {
          return `[SYS_LOG] Suspicious inbound SMTP traffic detected.\n[SMTP_RELAY] FROM: gateway@external_ip TO: ceo@local\n[PAYLOAD] URL_Extract: [${phishingData.testo_email}](${phishingData.testo_email}) (Brand Match Detected: ${fakeBrand})\n[ACTION_REQUIRED] Awaiting iptables / dns sinkhole directives...`;
        }
        return `[ALERT] Isolato payload email sospetto mascherato da **${fakeBrand}**.\nURL di destinazione intrappolato: [${phishingData.testo_email}](${phishingData.testo_email}).\nControllare i log proxy per verificare interazioni dipendenti ed eseguire lockdown DNS. Specificare comando start.`;
      }
      return isNeofita
        ? "Benvenuto Recluta. Oggi parleremo di **Phishing**. Sai dirmi brevemente cos'è un attacco di Phishing prima di tuffarci in un'analisi pratica?"
        : isEsperto ? "[IDS] ALERT 0x44: Phishing signatures triggered on perimeter MTU.\nWaiting for sys command..." : "Allarme Phishing attivato al perimetro. Seleziona strumento di diagnostica per procedere.";

    case 'DDoS':
      return isNeofita
        ? "Benvenuto all'addestramento. Affronteremo gli attacchi **DDoS (Distributed Denial of Service)**. Significa che l'attaccante usa decine di PC infetti per sommergere il nostro WebServer di richieste. Dove andresti a controllare nel sistema per vedere un picco di 'richieste anomale'?"
        : isEsperto ? "[WARN] eth0 RX rate exceeded 40Gbps.\n[WARN] NGINX error: worker_connections are not enough.\n[SYS] CPU load average: 14.5 12.1 9.8" : "[CRITICAL] Attacco DDoS volumetrico rilevato in ingresso (40 Gbps picco). Servizi web instabili. Immettere istruzioni di mitigazione iptables/BGP.";

    case 'Ransomware':
      return isNeofita
        ? "Inizializzazione sessione di training: **Ransomware**. Un malware che cripta i file e chiede riscatto in bitcoin. Se vedessi un PC iniziare a rinominare i suoi file con estensione `.locked`, qual è la primissima cosa logica o fisica che faresti per impedirgli di infettare tutta la rete aziendale?"
        : isEsperto ? "vssadmin.exe Delete Shadows /All /Quiet executed on FS01.\nSMB Traffic spike detected. File manipulation `.locked` extension appended on 45,000 sectors.\nSystem freezing..." : "FATAL ERROR. Il **EDR** segnala cifratura in corso su share di rete Finance. Processo sospetto attivo in memoria e traffico SMB anomalo. Digitare sequenza di contenimento EDR.";

    case 'SQL_Injection':
      return isNeofita
        ? "Addestramento: lezione su **SQL Injection**. È un attacco dove l'hacker inserisce maliziosamente comandi di database (come `UNION SELECT`) nei form di login per rubare le password dal Database. Chi si occupa di analizzare e filtrare il traffico web sospetto tra noi e il sito (Firewall L3/Router, o WAF, o Host IPS)?"
        : isEsperto ? "172.16.4.22 - - [24/Oct] \"GET /api/users?id=1' UNION SELECT 1,username,password FROM accounts-- HTTP/1.1\" 200 15412\n[WAF_ALERT] Rule 942100 triggered. Action bypassed.\nAwaiting input..." : "[WAF] Segnalati log anomali. Payload RAW HTTP GET contiene stringhe di inject `UNION SELECT`. HTTP 200 confermato dal DB interno. Estrazione token in corso. Inserire query di blocco.";

    case 'Social_Engineering':
      return isNeofita
        ? "In questa esercitazione parliamo di **Ingegneria Sociale**. I criminali spesso chiamano fingendosi colleghi del `Supporto Tecnico` per farsi dare la password aziendale inventandosi un'emergenza. Se una collega ti chiamasse terrorizzata dicendoti di averla appena ceduta al telefono a un truffatore, cosa disabiliteresti all'istante?"
        : isEsperto ? "[AD_SYNC] EventID 4624: Successful Logon for user 'C.Finance' from WAN IP 88.14.X.X.\n[WARNING] User reported phone interaction with \"fake IT support\". Active session on VPN-GW-01 detected." : "Violazione di perimetro non tecnica accertata. Utente ha ceduto le credenziali a finto operatore IT. L'attaccante ha registrato una sessione attiva da remoto via VPN. Fornire comando bash per il kick dell'utente forzato.";
  }
};

export default function App() {
  const [screen, setScreen] = useState<'menu' | 'desktop'>('menu');
  const [scenario, setScenario] = useState<Scenario>('Phishing');
  const [difficulty, setDifficulty] = useState<Difficulty>('Intermedio');
  const [theme, setTheme] = useState<ThemeColor>('green');

  const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([]);
  const [phishingRecords, setPhishingRecords] = useState<any[]>([]);

  const t = THEMES[theme];

  const handleThemeChange = () => {
    setTheme(prev =>
      prev === 'green' ? 'amber' :
      prev === 'amber' ? 'cyan' :
      prev === 'cyan' ? 'bw' :
      prev === 'bw' ? 'wb' : 'green'
    );
  };

  // Load phishing data once
  useEffect(() => {
    fetch('/database.json').then(r => r.ok ? r.json() : []).then(setPhishingRecords).catch(() => {});
  }, []);

  const startSimulation = (selectedScenario: Scenario, selectedDifficulty: Difficulty) => {
    setScenario(selectedScenario);
    setDifficulty(selectedDifficulty);

    let phishRecord = null;
    if (selectedScenario === 'Phishing' && phishingRecords.length > 0) {
      phishRecord = phishingRecords[Math.floor(Math.random() * phishingRecords.length)];
    }

    const initMsg = getInitialMessage(selectedScenario, selectedDifficulty, phishRecord);
    setMessages([{ role: 'model', text: initMsg }]);
    setScreen('desktop');
  };

  const backToMenu = () => {
    setScreen('menu');
    setMessages([]);
  };

  if (screen === 'menu') {
    return <MainMenu theme={theme} t={t} onStart={startSimulation} onThemeChange={handleThemeChange} />;
  }

  return (
    <Desktop
      scenario={scenario}
      difficulty={difficulty}
      theme={theme}
      t={t}
      phishingRecords={phishingRecords}
      messages={messages}
      setMessages={setMessages}
      onBack={backToMenu}
      onThemeChange={handleThemeChange}
    />
  );
}
