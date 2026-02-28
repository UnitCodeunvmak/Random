import { WebSocketService } from '../websocket.service';

export class TexasHoldemManager {
    private tables: Map<string, any> = new Map();

    createTable(id: string, minBet: number) {
        const table = {
            id,
            minBet,
            players: [],
            communityCards: [],
            pot: 0,
            status: 'waiting', // waiting, dealing, flop, turn, river, showdown
            currentTurn: 0
        };
        this.tables.set(id, table);
        return table;
    }

    joinTable(tableId: string, userId: string, username: string) {
        const table = this.tables.get(tableId);
        if (!table) throw new Error('Table not found');
        if (table.players.length >= 6) throw new Error('Table full');
        table.players.push({ userId, username, hand: [], bet: 0, status: 'playing' });
        WebSocketService.emitToRoom(\`poker:\${tableId}\`, 'poker:player_joined', { userId, username });
    }

    // state machine methods (bet, fold, nextRound) would go here
}
