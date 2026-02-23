import { WebSocketService } from '../websocket.service';
import { ProvablyFairService } from '../provably-fair.service';
import db from '../../db';

export class CrashGameManager {
    private static instance: CrashGameManager;
    private multiplier = 1.0;
    private crashPoint = 0;
    private status: 'waiting' | 'running' | 'crashed' = 'waiting';
    private players: Map<string, { userId: string, username: string, bet: number, cashedOut?: number }> = new Map();
    private serverSeed = '';
    private interval: NodeJS.Timeout | null = null;

    static getInstance() {
        if (!this.instance) this.instance = new CrashGameManager();
        return this.instance;
    }

    startRound() {
        this.status = 'waiting';
        this.multiplier = 1.0;
        this.players.clear();
        this.serverSeed = ProvablyFairService.generateServerSeed();
        this.crashPoint = ProvablyFairService.generateCrashPoint(this.serverSeed, 'crash-client', 1);

        let countdown = 10;
        const timer = setInterval(() => {
            WebSocketService.emitToRoom('crash', 'crash:waiting', { countdown });
            if (--countdown < 0) {
                clearInterval(timer);
                this.runGame();
            }
        }, 1000);
    }

    private runGame() {
        this.status = 'running';
        this.interval = setInterval(() => {
            this.multiplier += 0.01 * Math.pow(this.multiplier, 1.05);
            if (this.multiplier >= this.crashPoint) {
                this.crash();
            } else {
                WebSocketService.emitToRoom('crash', 'crash:tick', { multiplier: Math.floor(this.multiplier * 100) / 100 });
            }
        }, 100);
    }

    private async crash() {
        if (this.interval) clearInterval(this.interval);
        this.status = 'crashed';
        WebSocketService.emitToRoom('crash', 'crash:crashed', { multiplier: this.multiplier });
        // Log session...
        setTimeout(() => this.startRound(), 5000);
    }

    async bet(userId: string, username: string, amount: number) {
        if (this.status !== 'waiting') throw new Error('Game in progress');
        // Deduct balance...
        this.players.set(userId, { userId, username, bet: amount });
        WebSocketService.emitToRoom('crash', 'crash:bet', { userId, username, amount });
    }

    async cashOut(userId: string) {
        if (this.status !== 'running') throw new Error('Game not running');
        const p = this.players.get(userId);
        if (!p || p.cashedOut) throw new Error('Cannot cash out');
        p.cashedOut = this.multiplier;
        const win = p.bet * p.cashedOut;
        // Add balance...
        WebSocketService.emitToRoom('crash', 'crash:cashout', { userId, username: p.username, multiplier: p.cashedOut, win });
    }
}
