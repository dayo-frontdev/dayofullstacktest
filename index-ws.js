const express = require("express");
const app = express();
const server = require("http").createServer();

app.get("/", (req, res) => {
  res.sendFile("index.html", { root: __dirname });
});

server.on("request", app);

server.listen(3000, () => {
  console.log("Server started on port 3000");
});

/* Begin websocket */

const WebSocketServer = require("ws").Server;
const wss = new WebSocketServer({ server: server });

wss.on(
  "connection",
  (conenection = (ws) => {
    const numClients = wss.clients.size;
    console.log("Clients connected", numClients);

    wss.broadcast(`Current visitor: ${numClients}`);

    if (ws.readyState === ws.OPEN) {
      ws.send("Welcome to my server");
    }

    wss.on(
      "close",
      (close = () => {
        console.log("A client has disconnected");
      })
    );
  })
);

wss.broadcast = function broadcast(data) {
  wss.clients.forEach((client) => {
    client.send(data);
  });
};
