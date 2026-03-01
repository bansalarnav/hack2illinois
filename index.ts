import * as qrcode from "qrcode-terminal";
import { readFileSync } from "fs";
import { join } from "path";

interface Event {
  eventId: string;
  name: string;
  points: number;
  [key: string]: unknown;
}

interface EventsData {
  events: Event[];
}

const data: EventsData = JSON.parse(
  readFileSync(join(__dirname, "events.json"), "utf-8")
);

function generateQR(text: string): Promise<string> {
  return new Promise((resolve) => {
    (qrcode as any).generate(text, { small: true }, (qr: string) => {
      resolve(qr);
    });
  });
}

async function sendEventToEndpoint(eventId: string): Promise<void> {
  const url = "https://adonix.hackillinois.org/user/scan-event/";
  const authorization = "Bearer HAHA YOU THOUGHT?";

  try {
    const response = await fetch(url, {
      method: "PUT",
      headers: {
        "accept": "application/json, text/plain, */*",
        "Accept-Encoding": "gzip",
        "authorization": authorization,
        "Connection": "Keep-Alive",
        "Content-Type": "application/json",
        "Host": "adonix.hackillinois.org",
        "User-Agent": "okhttp/4.12.0"
      },
      body: JSON.stringify({ eventId })
    });

    const responseText = await response.text();
    console.log(`Event ID: ${eventId}`);
    console.log(`Status: ${response.status} ${response.statusText}`);
    console.log(`Response: ${responseText}`);
    console.log(await generateQR(eventId))
    console.log("─".repeat(80));
  } catch (error) {
    console.error(`Error sending event ${eventId}:`, error);
  }
}

async function main() {
  console.log(`Sending ${data.events.length} events to the endpoint...\n`);

  for (const event of data.events) {
    await sendEventToEndpoint(event.eventId);
  }

  console.log("\nAll events sent!");
}

main();
