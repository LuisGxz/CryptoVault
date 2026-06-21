import type { Server } from 'node:http';
import { WebSocket, WebSocketServer } from 'ws';
import { verifyAccess } from '../auth/tokens.js';
import type { MarketEngine } from '../market/engine.js';

export interface WsHub {
  notifyUser(userId: string, payload: unknown): void;
  close(): void;
}

/**
 * WebSocket price stream on /ws. Every client gets the live tick feed; clients that pass a
 * valid ?token= also receive personal `alert` events.
 */
export function setupWebSocket(server: Server, engine: MarketEngine): WsHub {
  const wss = new WebSocketServer({ server, path: '/ws' });
  const userSockets = new Map<string, Set<WebSocket>>();

  wss.on('connection', (socket, req) => {
    let userId: string | undefined;
    try {
      const token = new URL(req.url ?? '', 'http://localhost').searchParams.get('token');
      if (token) userId = verifyAccess(token).sub;
    } catch { /* anonymous price stream */ }

    if (userId) {
      if (!userSockets.has(userId)) userSockets.set(userId, new Set());
      userSockets.get(userId)!.add(socket);
    }

    socket.send(JSON.stringify({ type: 'snapshot', data: engine.snapshot() }));
    socket.on('close', () => {
      if (userId) userSockets.get(userId)?.delete(socket);
    });
  });

  const unsubscribe = engine.onTick((snap) => {
    const msg = JSON.stringify({ type: 'tick', data: snap });
    for (const client of wss.clients) {
      if (client.readyState === WebSocket.OPEN) client.send(msg);
    }
  });

  return {
    notifyUser(userId, payload) {
      const set = userSockets.get(userId);
      if (!set) return;
      const msg = JSON.stringify(payload);
      for (const s of set) if (s.readyState === WebSocket.OPEN) s.send(msg);
    },
    close() {
      unsubscribe();
      wss.close();
    },
  };
}
