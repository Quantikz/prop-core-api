import Fastify from 'fastify';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import { Server as SocketIOServer } from 'socket.io';
import { createServer } from 'http';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { authMiddleware } from './middleware/auth.middleware';
import { WebSocketService } from './modules/websocket/websocket.service';

dotenv.config();

const fastify = Fastify({ logger: true });
const prisma = new PrismaClient();

// Swagger Documentation
fastify.register(swagger, {
  swagger: {
    info: {
      title: 'PropCore API',
      description: 'B-Book Broker as a Service for Prop Trading Firms',
      version: '1.0.0'
    }
  }
});

fastify.register(swaggerUi, {
  routePrefix: '/docs'
});

// Create HTTP server for Socket.io
const httpServer = createServer(fastify.server);
const io = new SocketIOServer(httpServer, {
  cors: { origin: "*" }
});

const wsService = new WebSocketService(io);

fastify.get('/health', async () => {
  return { status: 'ok', timestamp: new Date() };
});

import { accountsRoutes } from './modules/accounts/accounts.routes';
import { tradingRoutes } from './modules/trading/trading.routes';
import { priceRoutes } from './modules/price/price.routes';
import { adminRoutes } from './modules/admin/admin.routes';

fastify.addHook('onRequest', async (request, reply) => {
  if (request.url.startsWith('/v1')) {
    await authMiddleware(request, reply);
  }
});

fastify.register(accountsRoutes, { prefix: '/v1' });
fastify.register(tradingRoutes, { prefix: '/v1' });
fastify.register(priceRoutes, { prefix: '/v1', wsService });
fastify.register(adminRoutes, { prefix: '/v1' });

const start = async () => {
  try {
    await fastify.listen({ port: Number(process.env.PORT) || 3000, host: '0.0.0.0' });
    console.log(`Server running on port ${process.env.PORT || 3000}`);
    console.log(`Swagger docs: http://localhost:${process.env.PORT || 3000}/docs`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();