import "dotenv/config";
import { createServer } from "http";
import { createApp } from "./app";
import { setupChatServer } from "./chat";

(async () => {
  const app = await createApp();
  const httpServer = createServer(app);

  setupChatServer(app, httpServer);

  const port = process.env.PORT ? parseInt(process.env.PORT) : 5000;
  httpServer.listen(port, () => {
    const time = new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
    console.log(`${time} [express] serving on port ${port}`);
  });
})();
