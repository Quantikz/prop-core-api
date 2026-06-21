import { FastifyInstance } from 'fastify';
import { TradingService } from './trading.service';

export async function tradingRoutes(fastify: FastifyInstance) {
  fastify.post('/accounts/:accountId/orders', async (request, reply) => {
    const { accountId } = request.params as { accountId: string };
    const { symbol, side, volume } = request.body as any;
    if (!symbol || !side || !volume) return reply.code(400).send({ error: 'Missing fields' });
    try {
      const result = await TradingService.executeMarketOrder(accountId, symbol, side, Number(volume));
      return reply.code(201).send({ ...result, message: 'Market order executed (simulated)' });
    } catch (error: any) {
      return reply.code(400).send({ error: error.message });
    }
  });
}