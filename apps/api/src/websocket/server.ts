import { WebSocket, WebSocketServer } from "ws";
import type { Server, IncomingMessage } from "node:http";
import { pool } from "../db.js";

interface BallEvent {
  id: string;
  match_id: string;
  innings_number: number;
  seq: number | string;
  over_number: number;
  ball_number: number;
  batter_runs: number;
  extra_runs: number;
  total_runs: number;
  wicket: boolean;
  extra_type: string | null;
  commentary?: string | null;
  created_at: Date | string;
}

interface ClientConnection {
  socket: WebSocket;
  matchId: string;
  replaying: boolean;
  bufferedEvents: Map<number, BallEvent>;
  lastSentSeq: number;
}

interface ConnectionInfo {
  matchId: string;
  since: number;
}

const clients = new Set<ClientConnection>();

const matchIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

let webSocketServer: WebSocketServer;

function sendMessage(socket: WebSocket, message: unknown): void {
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(message));
  }
}

function removeClient(client: ClientConnection): void {
  clients.delete(client);
}

export function broadcastBall(
  matchId: string,
  ball: BallEvent
): void {
  const seq = Number(ball.seq);

  for (const client of clients) {
    if (client.matchId !== matchId) continue;

    if (client.replaying) {
      client.bufferedEvents.set(seq, ball);
      continue;
    }

    if (seq <= client.lastSentSeq) continue;

    sendMessage(client.socket, {
      type: "ball",
      ball
    });

    client.lastSentSeq = seq;
  }
}

export function initializeWebSocket(server: Server): void {
  webSocketServer = new WebSocketServer({
    noServer: true
  });

  server.on("upgrade", (request, socket, head) => {
    const url = new URL(
      request.url ?? "/",
      "http://localhost"
    );

    if (url.pathname !== "/ws") {
      socket.destroy();
      return;
    }

    const matchId = url.searchParams.get("matchId");
    const sinceValue = url.searchParams.get("since") ?? "0";

    if (
      !matchId ||
      !matchIdPattern.test(matchId) ||
      !/^\d+$/.test(sinceValue)
    ) {
      socket.write(
        "HTTP/1.1 400 Bad Request\r\n\r\n"
      );
      socket.destroy();
      return;
    }

    const since = Number(sinceValue);

    if (!Number.isSafeInteger(since)) {
      socket.write(
        "HTTP/1.1 400 Bad Request\r\n\r\n"
      );
      socket.destroy();
      return;
    }

    webSocketServer.handleUpgrade(
      request,
      socket,
      head,
      (ws) => {
        webSocketServer.emit(
          "connection",
          ws,
          request,
          {
            matchId,
            since
          } satisfies ConnectionInfo
        );
      }
    );
  });

  webSocketServer.on(
    "connection",
    async (
      socket: WebSocket,
      _request: IncomingMessage,
      connectionInfo: ConnectionInfo
    ) => {
      const client: ClientConnection = {
        socket,
        matchId: connectionInfo.matchId,
        replaying: true,
        bufferedEvents: new Map(),
        lastSentSeq: connectionInfo.since
      };

      clients.add(client);

      socket.on("close", () => {
        removeClient(client);
      });

      socket.on("error", (error) => {
        console.error("WebSocket client error:", error);
        removeClient(client);
      });

      try {
        const result = await pool.query<BallEvent>(
          `SELECT *
           FROM public.balls
           WHERE match_id = $1
           AND seq > $2
           ORDER BY seq ASC`,
          [client.matchId, connectionInfo.since]
        );

        for (const ball of result.rows) {
          const seq = Number(ball.seq);

          sendMessage(socket, {
            type: "ball",
            ball
          });

          client.lastSentSeq = Math.max(
            client.lastSentSeq,
            seq
          );
        }

        const buffered = [
          ...client.bufferedEvents.entries()
        ].sort((a, b) => a[0] - b[0]);

        for (const [seq, ball] of buffered) {
          if (seq <= client.lastSentSeq) continue;

          sendMessage(socket, {
            type: "ball",
            ball
          });

          client.lastSentSeq = seq;
        }

        client.bufferedEvents.clear();
        client.replaying = false;

        sendMessage(socket, {
          type: "connected",
          matchId: client.matchId,
          lastSeq: client.lastSentSeq
        });

      } catch (error) {
        console.error("WebSocket replay error:", error);

        sendMessage(socket, {
          type: "error",
          message: "Unable to load match history"
        });

        socket.close(1011, "Replay failed");
        removeClient(client);
      }
    }
  );

  console.log("Krikbuzz WebSocket server initialized");
}