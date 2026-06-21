import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export class RiskService {
  static async checkRisk(accountId: string) {
    const account = await prisma.account.findUnique({ where: { id: accountId }, include: { riskRule: true } });
    if (!account?.riskRule) return { canTrade: true };
    // Add real risk logic here
    return { canTrade: true, status: 'ok' };
  }
}