import { Server as SocketIOServer } from 'socket.io';
export class WebSocketService {
  private io: SocketIOServer;
  constructor(io: SocketIOServer) { this.io = io; this.setupListeners(); }
  private setupListeners() {
    this.io.on('connection', (socket) => {
      socket.on('subscribe', (data) => { socket.join(`account:${data.accountId}`); });
    });
  }
  public broadcastPrice(symbol: string, bid: number, ask: number) {
    this.io.emit('price_update', { symbol, bid, ask, timestamp: new Date() });
  }
  public broadcastAccountUpdate(accountId: string, data: any) {
    this.io.to(`account:${accountId}`).emit('account_update', data);
  }
}