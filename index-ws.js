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

process.on("SIGINT", () => {
  wss.clients.forEach((client) => {
    client.close();
  });
  console.log("Shuttind down db");
  server.close(() => {
    shutdownDB();
  });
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

    db.run(`INSERT INTO visitors (count, time)
        VALUES (${numClients}, datetime('now'))
        `);

    ws.on(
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

/* web socket end */

/* begin database */

// prettier-ignore
const sqlite = require('sqlite3');
// prettier-ignore
const db = new sqlite.Database(':memory:');

db.serialize(() => {
  db.run(
    `
        CREATE TABLE visitors (
        count INTEGER,
        time TEXT
        )
        `
  );
});

const getCounts = () => {
  db.each("SELECT * FROM visitors", (err, row) => {
    console.log(row);
  });
};

const shutdownDB = () => {
  getCounts();
  console.log("Shutting down db");
  db.close();
};
