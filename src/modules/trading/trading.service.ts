import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export class TradingService {
  static async executeMarketOrder(accountId: string, symbol: string, side: string, volume: number) {
    const account = await prisma.account.findUnique({ where: { id: accountId } });
    if (!account) throw new Error('Account not found');
    const currentPrice = symbol === 'XAUUSD' ? 2650.50 : 1.0850;
    const order = await prisma.order.create({ data: { accountId, symbol, side, volume, price: currentPrice, status: 'filled' } });
    const position = await prisma.position.create({ data: { accountId, symbol, side, volume, openPrice: currentPrice, currentPrice, unrealizedPnl: 0 } });
    const newEquity = Number(account.currentEquity) - (volume * 5);
    await prisma.account.update({ where: { id: accountId }, data: { currentEquity: newEquity } });
    return { order, position, newEquity };
  }
}