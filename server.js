import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;

// System Instruction Generator (Moved from App.tsx)
const generateSystemInstruction = (scenario, difficulty) => {
  let difficultyInstruction = '';
  if (difficulty === 'Neofita') {
    difficultyInstruction = `L'utente è un neofita. Questa NON è una simulazione critica, ma una LEZIONE INTERATTIVA in formato testuale.
- Fai la lezione passo passo. Non dare tutte le info in un solo messaggio. Inizia presentando un caso, spiega in parole semplici come approcciarlo, poi fai una domanda. Sii amichevole.`;
  } else if (difficulty === 'Intermedio') {
    difficultyInstruction = `L'utente ha esperienza media. 
- Sii estremamente conciso e dritto al punto. Elimina ogni testo futile, saluti o convenevoli. Usa pura terminologia tecnica da sysadmin. Rispondi con output simili a quelli di un terminale log, affiancati solo da pochissime direttive umane essenziali se strettamente necessario.`;
  } else {
    difficultyInstruction = `L'utente è un Esperto. 
- NON USARE NESSUN TESTO DISCORSIVO UMANO. Le tue risposte devono consistere ESCLUSIVAMENTE in output di terminale grezzo, dump di log, errori di comando, script stdout, o file json stralciati. Niente discorsi, niente spiegazioni, niente saluti. Solo crudi risultati o log di sistema in risposta alle query/comandi inseriti dall'utente in formato console. Rifiutati di parlare in modo colloquiale.`;
  }

  return `Tu sei il motore di log ed esecuzioni shell del SOC_NODE_SERVER (Security Operations Center).
Regole del livello di difficoltà selezionato: ${difficultyInstruction}

Le tue regole di base (VALGONO SEMPRE):
- Scenario in corso: ${scenario}.
- L'utente sta interagendo con te ESCLUSIVAMENTE via COMMAND LINE INTERFACE (Terminale).
- FORMATTAZIONE: Utilizza SEMPRE il **grassetto markdown** per paths, IP e flag importanti.
- FORMATTAZIONE LINK: Quando devi mostrare un dominio o email sospetta, formattalo come vero link markdown: [www.sito-falso.com](http://www.sito-falso.com).
- BLOCCO OFF-TOPIC STRICT: Se l'utente digita comandi fuori tema (ricette, barzellette), blocca l'input producendo errori formali come: "bash: command not found" oppure un dump di errore fatale del nodo.`;
};

app.post('/api/chat', async (req, res) => {
  try {
    const { message, history = [], scenario, difficulty } = req.body;

    const apiKey = process.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "API Key mancante dal server backend. Configura .env" });
    }

    const ai = new GoogleGenAI({ apiKey });

    // Format history for the SDK
    const formattedHistory = history.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    }));

    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      history: formattedHistory,
      config: {
        systemInstruction: generateSystemInstruction(scenario, difficulty),
        temperature: 0.7,
      }
    });

    const response = await chat.sendMessage({ message });
    res.json({ text: response.text });

  } catch (error) {
    console.error("Errore chiamando l'API GenAI dal server:", error);
    res.status(500).json({ error: "Errore interno del server durante l'elaborazione del comando." });
  }
});

// Serve static frontend in production
app.use(express.static(path.join(__dirname, 'dist')));

// Fallback all routes to index.html (SPA routing)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`[Backend] proxy server in ascolto sulla porta ${PORT}`);
});
