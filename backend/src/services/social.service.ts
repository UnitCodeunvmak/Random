import db from '../db';
import { WebSocketService } from './websocket.service';

export class SocialService {
    static async sendMessage(userId: string, username: string, room: string, message: string) {
        const msg = { id: Date.now(), userId, username, message, timestamp: new Date() };
        WebSocketService.emitToRoom(room, 'chat:message', msg);
        return msg;
    }

    static broadcastBet(userId: string, username: string, game: string, amount: number, win: number) {
        WebSocketService.emitToRoom('lobby', 'bet:feed', { userId, username, game, amount, win });
    }
}
