import { FastifyInstance } from 'fastify';
import { WebSocketService } from '../websocket/websocket.service';

export async function priceRoutes(fastify: FastifyInstance, wsService: WebSocketService) {
  fastify.post('/price/tick', async (request, reply) => {
    const { symbol, bid, ask } = request.body as any;
    if (!symbol || !bid || !ask) return reply.code(400).send({ error: 'Missing fields' });
    wsService.broadcastPrice(symbol, bid, ask);
    return { status: 'received' };
  });
}