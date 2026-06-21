import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { randomBytes } from 'crypto';
const prisma = new PrismaClient();
export async function adminRoutes(fastify: FastifyInstance) {
  fastify.post('/admin/tenants', async (request, reply) => {
    const { name } = request.body as any;
    const apiKey = randomBytes(32).toString('hex');
    const tenant = await prisma.tenant.create({ data: { name, apiKey } });
    return reply.code(201).send({ tenant, message: 'Tenant created. Save the apiKey.' });
  });
}