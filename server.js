import express from "express";
import makeWASocket, {
  useMultiFileAuthState
} from "@whiskeysockets/baileys";
import pino from "pino";

const app = express();
app.use(express.json());
app.use(express.static("public"));

const sessions = new Map();

app.post("/pair", async (req, res) => {
  try {
    const number = String(req.body.number || "").replace(/\D/g, "");

    if (number.length < 10 || number.length > 15) {
      return res.status(400).json({ error: "Invalid phone number" });
    }

    if (sessions.has(number)) {
      return res.status(409).json({ error: "Pairing already started" });
    }

    const { state, saveCreds } =
      await useMultiFileAuthState(`./session/${number}`);

    const sock = makeWASocket({
      auth: state,
      logger: pino({ level: "silent" })
    });

    sock.ev.on("creds.update", saveCreds);
    sessions.set(number, sock);

    const code = await sock.requestPairingCode(number);

    res.json({ code });
  } catch {
    res.status(500).json({ error: "Could not create pairing code" });
  }
});

app.get("/", (req, res) => {
  res.send("MOHAN MD BOT Pairing Server");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`MOHAN MD BOT running on port ${PORT}`);
});
