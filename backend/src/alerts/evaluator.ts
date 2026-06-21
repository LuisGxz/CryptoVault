import type { MarketEngine } from '../market/engine.js';
import { prisma } from '../prisma.js';
import type { WsHub } from '../ws/stream.js';

/**
 * Periodically checks active price alerts against the live market. When an alert's condition is
 * met it's marked triggered (once) and pushed to the owner over WebSocket.
 */
export function startAlertEvaluator(engine: MarketEngine, hub: WsHub, intervalMs = 2000): () => void {
  const timer = setInterval(async () => {
    try {
      const alerts = await prisma.alert.findMany({ where: { active: true } });
      for (const a of alerts) {
        const price = engine.priceOf(a.coinSymbol);
        if (price === undefined) continue;
        const hit = a.direction === 'ABOVE' ? price >= a.targetPrice : price <= a.targetPrice;
        if (!hit) continue;
        const updated = await prisma.alert.update({
          where: { id: a.id },
          data: { active: false, triggeredAt: new Date() },
        });
        hub.notifyUser(a.userId, { type: 'alert', data: { ...updated, price } });
      }
    } catch { /* transient DB hiccup — try again next tick */ }
  }, intervalMs);
  return () => clearInterval(timer);
}
