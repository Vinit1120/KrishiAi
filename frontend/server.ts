import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { TranslationServiceClient } from "@google-cloud/translate";
import textToSpeech from "@google-cloud/text-to-speech";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
import fs from "fs";
import Groq from "groq-sdk";
import { GoogleGenAI } from "@google/genai";
import googletrans from "googletrans";
const tr: any = (googletrans as any).translate;

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Google Cloud Clients
const translateClient = new TranslationServiceClient();
const ttsClient = new textToSpeech.TextToSpeechClient();
const genAI = new GoogleGenAI({ apiKey: process.env.VITE_GEMINI_API_KEY || "" });

// Initialize Nodemailer Transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_SECURE === "true", // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Initialize Groq Clients (Multiple Keys Support)
const groqKeys = [
  process.env.GROQ_API_KEY,
  process.env.GROQ_API_KEY_1,
  process.env.GROQ_API_KEY_2,
  process.env.GROQ_API_KEY_3,
  process.env.FALLBACK_GROQ_API_KEY, // Fallback key
].filter(Boolean) as string[];

let currentGroqKeyIndex = 0;

function getGroqClient() {
  if (groqKeys.length === 0) return null;
  const client = new Groq({ apiKey: groqKeys[currentGroqKeyIndex] });
  return client;
}

function rotateGroqKey() {
  if (groqKeys.length > 1) {
    currentGroqKeyIndex = (currentGroqKeyIndex + 1) % groqKeys.length;
    console.log(`[GROQ] Switched to API Key Index: ${currentGroqKeyIndex}`);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3001;

  app.use(express.json());

  // API Route for Translation (Combined Groq + Google Fallback)
  app.post("/api/translate", async (req, res) => {
    try {
      const { text, targetLanguageCode, sourceLanguageCode = 'auto' } = req.body;

      console.log(`[TRANSLATE] ${sourceLanguageCode} -> ${targetLanguageCode}: "${text.substring(0, 30)}..."`);

      // Primary: GoogleTrans (Fast & Reliable)
      try {
        const result = await tr(text, {
          from: sourceLanguageCode === 'en' ? 'en' : sourceLanguageCode,
          to: targetLanguageCode
        });

        if (result && result.text) {
          return res.json({ translatedText: result.text, provider: 'googletrans' });
        }
      } catch (gtError: any) {
        console.error("GoogleTrans Error:", gtError.message);
      }

      // Fallback 1: Groq
      const groq = getGroqClient();
      if (groq) {
        try {
          const completion = await groq.chat.completions.create({
            messages: [
              {
                role: "system",
                content: `Translate to ${targetLanguageCode}. Only translation.`
              },
              { role: "user", content: text }
            ],
            model: "llama-3.1-8b-instant",
          });
          const translatedText = completion.choices[0]?.message?.content?.trim();
          if (translatedText) return res.json({ translatedText, provider: 'groq' });
        } catch (e: any) {
          console.error("Groq Translation Error:", e.message);
        }
      }

      // Fallback 2: Gemini
      try {
        const result: any = await genAI.models.generateContent({
          model: "gemini-1.5-flash",
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `Translate to ${targetLanguageCode}. Only translation: ${text}`
                }
              ]
            }
          ]
        });
        const translatedText = result.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (translatedText) {
          return res.json({ translatedText, provider: "gemini" });
        }
      } catch (e: any) {
        console.error("Gemini Translation Error:", e.message);
      }

      res.status(500).json({ error: "All translation providers failed" });
    } catch (error) {
      console.error("Critical Translation Error:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  // API Route for Batch Translation (to make code smaller in frontend)
  app.post("/api/translate-batch", async (req, res) => {
    try {
      const { texts, targetLanguageCode } = req.body;
      const keys = Object.keys(texts);
      const values = Object.values(texts) as string[];

      console.log(`[BATCH] Translating ${keys.length} items to ${targetLanguageCode}`);
      try {
        const result = await (tr as any)(values, { to: targetLanguageCode });
        if (result && result.textArray) {
          const translations: any = {};
          keys.forEach((key, i) => {
            translations[key] = result.textArray[i];
          });
          return res.json({ translations, provider: 'googletrans' });
        }
      } catch (gtError: any) {
        console.error("GoogleTrans Batch Error:", gtError.message);
      }

      // Fallback 1: Groq (Batch)
      const groq = getGroqClient();
      if (groq) {
        try {
          const prompt = `Translate this JSON object values into ${targetLanguageCode}. Return ONLY JSON. JSON: ${JSON.stringify(texts)}`;
          const completion = await groq.chat.completions.create({
            messages: [{ role: "user", content: prompt }],
            model: "llama-3.3-70b-versatile",
            response_format: { type: "json_object" }
          });
          const result = JSON.parse(completion.choices[0]?.message?.content || "{}");
          return res.json({ translations: result, provider: 'groq' });
        } catch (e: any) {
          console.error("Groq Batch Error:", e.message);
        }
      }

      console.log(`[BATCH] Falling back to Gemini for batch...`);
      // Fallback 2: Gemini (Batch)
      try {
        const model = (genAI as any).getGenerativeModel({ model: "gemini-1.5-flash" });
        const geminiResult = await model.generateContent(`Translate the values of this JSON object into ${targetLanguageCode}. Keep the keys exactly the same. Return ONLY the JSON object. JSON: ${JSON.stringify(texts)}`);
        const textResponse = geminiResult.response.text();
        const jsonMatch = textResponse.match(/\{[\s\S]*\}/);
        const result = JSON.parse(jsonMatch ? jsonMatch[0] : textResponse);
        return res.json({ translations: result, provider: 'gemini' });
      } catch (e: any) {
        console.error("Gemini Batch Error:", e.message);
      }

      res.status(500).json({ error: "Batch translation failed" });
    } catch (error) {
      console.error("Critical Batch Translation Error:", error);
      res.status(500).json({ error: "Internal Server Error" });
    }
  });

  // API Route for Text-to-Speech
  app.post("/api/tts", async (req, res) => {
    try {
      const { text, languageCode, voiceName } = req.body;

      const voice: any = {
        languageCode: languageCode || 'en-US',
      };

      if (voiceName) {
        voice.name = voiceName;
      }

      const request = {
        input: { text },
        voice,
        audioConfig: { audioEncoding: 'MP3' as const },
      };

      const [response] = await ttsClient.synthesizeSpeech(request);
      const audioContent = response.audioContent;

      if (audioContent) {
        res.set('Content-Type', 'audio/mpeg');
        res.send(audioContent);
      } else {
        res.status(500).json({ error: "TTS failed to generate audio" });
      }
    } catch (error) {
      console.error("TTS Error:", error);
      res.status(500).json({ error: "TTS failed" });
    }
  });

  // API Route for AI Chat (Python Backend Primary for Agri Intelligence)
  app.post("/api/chat", async (req, res) => {
    try {
      const { query, history = [], language = 'English' } = req.body;
      if (!query) return res.status(400).json({ error: "Query is required" });

      console.log(`[CHAT] Attempting Python Agri Router for: "${query.substring(0, 30)}..." with history (${history.length} msgs)`);

      try {
        // Try Python Backend First (Smart Router)
        const pythonResponse = await fetch("http://127.0.0.1:8000/api/chat/json", {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query, history, language })
        });

        if (pythonResponse.ok) {
          const data = await pythonResponse.json();
          if (data.response) {
            console.log("[CHAT] Python Router Success");
            return res.json({ response: data.response });
          }
        }
      } catch (proxyError) {
        console.warn("[PROXY WARN] Python Backend unavailable, falling back to Groq/Gemini");
      }

      // Fallback to Groq (Original Logic)
      const langMap: any = {
        'English': 'ENGLISH',
        'Hindi': 'HINDI',
        'Hindi (हिन्दी)': 'HINDI'
      };
      const currentLang = langMap[language] || 'ENGLISH';

      const groq = getGroqClient();
      if (!groq) throw new Error("No Groq client available");

      const systemPrompt = `You are KhetSaathiAi, a strict multilingual agricultural assistant.
      
STRICT LANGUAGE RULE:
Always respond ONLY in ${currentLang}.
Translate your knowledge into ${currentLang} before responding.
Never mix languages.

Context:
Farmer's query: ${query}`;

      const completion = await groq.chat.completions.create({
        messages: [{ role: "system", content: systemPrompt }, { role: "user", content: query }],
        model: "llama-3.3-70b-versatile",
      });

      const responseText = completion.choices[0]?.message?.content || "I'm sorry, I couldn't process that.";
      res.json({ response: responseText });
    } catch (error: any) {
      console.error("Chat Error:", error.message);

      // Rotate key on error if possible
      rotateGroqKey();

      // Final Fallback to Gemini if Groq fails
      try {
        const geminiModel = "gemini-1.5-flash";
        const response = await genAI.models.generateContent({
          model: geminiModel,
          contents: [{ role: "user", parts: [{ text: `Respond in ${req.body.language || 'English'}. You are an agri expert. User asks: ${req.body.query}` }] }]
        });
        res.json({ response: response.candidates?.[0]?.content?.parts?.[0]?.text || "AI failure" });
      } catch (e: any) {
        console.error("Gemini Fallback Error:", e.message);
        res.status(500).json({ error: "AI Chat failed completely" });
      }
    }
  });

  // Proxy for Agricultural Modules (Forward to Python Backend on port 8000)
  const agriRoutes = ["/api/recommendation", "/api/rotation", "/api/mandi", "/api/disease", "/api/weather"];

  agriRoutes.forEach(route => {
    app.post(route, async (req, res) => {
      try {
        console.log(`[PROXY] Forwarding ${route} to Python Backend...`);
        // We use fetch because it's built-in and simple for this case
        // Note: We need to handle both JSON and Multipart data if necessary
        // But for now, let's assume simple JSON forwarding where possible

        const pythonBackendUrl = `http://127.0.0.1:8000${route}`;

        // Since we don't have a full proxy, we handle the most common ones
        // For simplicity, we just return a message if it's not implemented yet
        // But actually, we should try to fetch

        const response = await fetch(pythonBackendUrl, {
          method: 'POST',
          headers: req.headers as any,
          body: JSON.stringify(req.body)
        });

        const data = await response.json();
        res.status(response.status).json(data);
      } catch (error: any) {
        console.error(`[PROXY ERROR] ${route}:`, error.message);
        res.status(503).json({ error: "Agricultural Service Unavailable. Please ensure the Python backend is running on port 8000." });
      }
    });

    // Also handle GET if needed
    app.get(route + "/:param", async (req, res) => {
      try {
        const pythonBackendUrl = `http://127.0.0.1:8000${route}/${req.params.param}`;
        const response = await fetch(pythonBackendUrl);
        const data = await response.json();
        res.status(response.status).json(data);
      } catch (error) {
        res.status(503).json({ error: "Service Unavailable" });
      }
    });
  });

  // API Route for Voice Translation (Groq Primary)
  app.post("/api/voice-translate", async (req, res) => {
    try {
      const { text, targetLanguage } = req.body;
      if (!text) return res.status(400).json({ error: "Text is required" });

      const cleanLang = targetLanguage.split(' (')[0]; // Convert 'Hindi (हिन्दी)' to 'Hindi'

      const groq = getGroqClient();
      if (!groq) throw new Error("No Groq client available");

      const systemPrompt = `You are a professional translator. 
      The following text is a transcription of someone speaking, possibly in Hinglish (Hindi in Roman script), pure Hindi, or mixed languages.
      Translate it into proper, formal ${targetLanguage}. 
      If it's already in ${targetLanguage}, just fix any grammatical errors.
      Output ONLY the translated text. Do not add any explanations.`;

      const completion = await groq.chat.completions.create({
        messages: [{ role: "system", content: systemPrompt }, { role: "user", content: text }],
        model: "llama-3.1-8b-instant",
      });

      const translatedText = completion.choices[0]?.message?.content?.trim() || text;
      res.json({ translatedText });
    } catch (error: any) {
      console.error("Voice Translate Error:", error.message);
      res.json({ translatedText: req.body.text });
    }
  });

  // API Route for Password Reset Email (SMTP)
  app.post("/api/password-reset", async (req, res) => {
    try {
      const { email, userName } = req.body;

      if (!email) {
        return res.status(400).json({ error: "Email is required" });
      }

      // Load Firebase config for REST API
      const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
      if (!fs.existsSync(configPath)) {
        throw new Error("Firebase config file not found");
      }
      const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));

      // 1. Generate OOB code via Firebase REST API
      const fbResponse = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${firebaseConfig.apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestType: "PASSWORD_RESET",
          email: email.trim()
        })
      });

      const fbData = await fbResponse.json();

      if (!fbResponse.ok) {
        throw new Error(fbData.error?.message || "Failed to generate reset link from Firebase");
      }

      const resetLink = `https://${firebaseConfig.authDomain}/__/auth/action?mode=resetPassword&oobCode=${fbData.oobCode}`;

      // 2. Send email via SMTP
      const mailOptions = {
        from: `"KhetSaathiAi" <${process.env.SMTP_USER}>`,
        to: email,
        subject: "Reset Your Password – KhetSaathiAi",
        text: `Hello,\n\nWe received a request to reset your password for your KhetSaathiAi account.\n\nClick the link below to reset your password:\n\n${resetLink}\n\nIf you did not request this, please ignore this email.\n\nThanks,\nTeam KhetSaathiAi`,
        html: `
          <div style="font-family: sans-serif; padding: 20px; color: #333; max-width: 600px; margin: auto; border: 1px solid #eee; border-radius: 10px;">
            <h2 style="color: #10b981;">Hello,</h2>
            <p>We received a request to reset your password for your KhetSaathiAi account.</p>
            <p>Click the button below to reset your password:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetLink}" style="background-color: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Reset Password</a>
            </div>
            <p>If the button doesn't work, you can also copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #666; font-size: 12px;">${resetLink}</p>
            <p>If you did not request this, please ignore this email.</p>
            <p style="margin-top: 30px;">Thanks,<br><strong>Team KhetSaathiAi</strong></p>
          </div>
        `,
      };

      if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
        console.log(`[SMTP SIMULATION] To: ${email}, Subject: Reset Your Password – KhetSaathiAi`);
        console.log(`[SMTP SIMULATION] Link: ${resetLink}`);
        return res.json({ success: true, message: "Email simulation successful (Missing SMTP credentials)" });
      }

      await transporter.sendMail(mailOptions);
      console.log(`[SMTP SUCCESS] Password reset email sent to ${email}`);
      res.json({ success: true, message: "Password reset email sent successfully" });
    } catch (error) {
      console.error("[SMTP ERROR] Password Reset Email Failed:", error);
      res.status(500).json({ error: "Failed to send password reset email" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
