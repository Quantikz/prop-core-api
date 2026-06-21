import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function accountsRoutes(fastify: FastifyInstance) {
  fastify.post('/accounts', async (request, reply) => {
    const { tenantId, type, initialBalance, leverage } = request.body as any;
    if (!tenantId || !type || !initialBalance) {
      return reply.code(400).send({ error: 'Missing required fields' });
    }
    const account = await prisma.account.create({
      data: { tenantId, type, initialBalance, currentEquity: initialBalance, leverage: leverage || 100 }
    });
    return reply.code(201).send(account);
  });

  fastify.get('/accounts/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const account = await prisma.account.findUnique({ where: { id }, include: { positions: true, riskRule: true } });
    if (!account) return reply.code(404).send({ error: 'Account not found' });
    return account;
  });
}