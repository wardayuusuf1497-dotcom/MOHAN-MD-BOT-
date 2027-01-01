import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason
} from "@japofc/baileys";

import pino from "pino";
import QRCode from "qrcode-terminal";

async function startBot() {
  const { state, saveCreds } =
    await useMultiFileAuthState("./session");

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" }),
    printQRInTerminal: false
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", ({ connection, qr, lastDisconnect }) => {
    if (qr) {
      console.log("SCAN THIS QR CODE:");
      QRCode.generate(qr, { small: true });
    }

    if (connection === "open") {
      console.log("MOHAN-MD-BOT-2027 CONNECTED!");
      console.log("Session credentials saved securely.");
    }

    if (connection === "close") {
      const code = lastDisconnect?.error?.output?.statusCode;
      if (code !== DisconnectReason.loggedOut) startBot();
    }
  });
}

startBot().catch(console.error);
