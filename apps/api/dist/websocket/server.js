import { WebSocket, WebSocketServer } from "ws";
import { pool } from "../db.js";
const clients = new Set();
const matchIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
let webSocketServer;
function sendMessage(socket, message) {
    if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(message));
    }
}
function removeClient(client) {
    clients.delete(client);
}
export function broadcastBall(matchId, ball) {
    const seq = Number(ball.seq);
    for (const client of clients) {
        if (client.matchId !== matchId)
            continue;
        if (client.replaying) {
            client.bufferedEvents.set(seq, ball);
            continue;
        }
        if (seq <= client.lastSentSeq)
            continue;
        sendMessage(client.socket, {
            type: "ball",
            ball
        });
        client.lastSentSeq = seq;
    }
}
export function initializeWebSocket(server) {
    webSocketServer = new WebSocketServer({
        noServer: true
    });
    server.on("upgrade", (request, socket, head) => {
        const url = new URL(request.url ?? "/", "http://localhost");
        if (url.pathname !== "/ws") {
            socket.destroy();
            return;
        }
        const matchId = url.searchParams.get("matchId");
        const sinceValue = url.searchParams.get("since") ?? "0";
        if (!matchId ||
            !matchIdPattern.test(matchId) ||
            !/^\d+$/.test(sinceValue)) {
            socket.write("HTTP/1.1 400 Bad Request\r\n\r\n");
            socket.destroy();
            return;
        }
        const since = Number(sinceValue);
        if (!Number.isSafeInteger(since)) {
            socket.write("HTTP/1.1 400 Bad Request\r\n\r\n");
            socket.destroy();
            return;
        }
        webSocketServer.handleUpgrade(request, socket, head, (ws) => {
            webSocketServer.emit("connection", ws, request, {
                matchId,
                since
            });
        });
    });
    webSocketServer.on("connection", async (socket, _request, connectionInfo) => {
        const client = {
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
            const result = await pool.query(`SELECT *
           FROM public.balls
           WHERE match_id = $1
           AND seq > $2
           ORDER BY seq ASC`, [client.matchId, connectionInfo.since]);
            for (const ball of result.rows) {
                const seq = Number(ball.seq);
                sendMessage(socket, {
                    type: "ball",
                    ball
                });
                client.lastSentSeq = Math.max(client.lastSentSeq, seq);
            }
            const buffered = [
                ...client.bufferedEvents.entries()
            ].sort((a, b) => a[0] - b[0]);
            for (const [seq, ball] of buffered) {
                if (seq <= client.lastSentSeq)
                    continue;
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
        }
        catch (error) {
            console.error("WebSocket replay error:", error);
            sendMessage(socket, {
                type: "error",
                message: "Unable to load match history"
            });
            socket.close(1011, "Replay failed");
            removeClient(client);
        }
    });
    console.log("Krikbuzz WebSocket server initialized");
}
