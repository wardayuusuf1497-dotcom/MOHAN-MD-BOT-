import makeWASocket, {
  useMultiFileAuthState
} from "@japofc/baileys";

import pino from "pino";
import readline from "readline";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function start() {
  const { state, saveCreds } =
    await useMultiFileAuthState("./session");

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" })
  });

  if (!sock.authState.creds.registered) {
    rl.question("Enter WhatsApp number with country code: ", async number => {
      const code = await sock.requestPairingCode(number.replace(/\D/g, ""));
      console.log("MOHAN MD PAIRING CODE:", code);
      rl.close();
    });
  }

  sock.ev.on("creds.update", saveCreds);
}

start().catch(console.error);
