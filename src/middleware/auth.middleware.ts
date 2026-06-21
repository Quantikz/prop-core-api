import { FastifyRequest, FastifyReply } from 'fastify';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export async function authMiddleware(request: FastifyRequest, reply: FastifyReply) {
  const apiKey = request.headers['x-api-key'] as string;
  if (!apiKey) return reply.code(401).send({ error: 'Missing X-API-Key' });
  const tenant = await prisma.tenant.findUnique({ where: { apiKey } });
  if (!tenant) return reply.code(401).send({ error: 'Invalid API Key' });
  (request as any).tenant = tenant;
}