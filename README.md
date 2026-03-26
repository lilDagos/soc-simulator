<div align="center">
  <h1>🛡️ SOC Simulator - Zero</h1>
  <p>An Interactive Cybersecurity Incident Response Simulator built with React, Vite, and Node.js.</p>
</div>

## 📌 Descrizione
**SOC Simulator** è un'applicazione Web che simula un Security Operations Center (SOC). 
Permette agli utenti (dai Neofiti agli Esperti) di cimentarsi nella mitigazione di minacce informatiche (Phishing, DDoS, Ransomware, SQL Injection e Social Engineering) attraverso una finta shell bash interattiva alimentata da **Google Gemini AI**.

## 🏗️ Architettura Sicura
L'applicazione è progettata in due livelli per nascondere e proteggere le chiavi API:
- **Frontend**: GUI moderna costruita in React/Vite che funge da terminale del simulatore e invia i log al backend.
- **Backend/Proxy**: Server Express in Node.js locale sulla porta 3001 che elabora in sicurezza le chiamate all'AI di Google Gemini evitando esposizioni client-side.

---

## 🚀 Come iniziare (Run Locally)

### 1. Prerequisiti
Assicurati di avere installato [Node.js](https://nodejs.org/) sul tuo sistema.

### 2. Installazione
Clona il progetto e installa tutte le dipendenze:
```bash
git clone https://github.com/tuo-username/soc-simulator.git
cd soc-simulator
npm install
```

### 3. Chiave API Google Gemini
1. Genera una chiave API gratuita da [Google AI Studio](https://aistudio.google.com/).
2. Crea un file nominato `.env` nella root del progetto copiando il `.env.example`.
3. Incolla la tua chiave al suo interno:
```env
VITE_GEMINI_API_KEY=LaTuaChiaveAPI_Qui
```
*(Il file `.env` è inserito nel `.gitignore` e non verrà caricato online per la tua sicurezza!)*

### 4. Avvio (Server + Client in sincrono)
Poiché l'app conta su un Proxy Backend per funzionare in sicurezza:
```bash
npm run dev
```
*(Questo comando avvierà simultaneamente il server Express dietro le quinte e l'interfaccia Vite per il browser).*

---

## 🛠️ Stack Tecnologico
- **Frontend**: React 19, Vite, Tailwind CSS, Lucide React (icone)
- **Backend**: Express, Cors, dotenv
- **Motore AI**: `@google/genai` (Gemini 2.5 Flash / 3.0 Experimental)

## 📄 Licenza
Uso libero per esercitazione e formazione in ambito cybersecurity.
