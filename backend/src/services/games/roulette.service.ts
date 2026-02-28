import { GameEngineService } from '../game-engine.service';
import { ProvablyFairService } from '../provably-fair.service';
import db from '../../db';

export type RouletteBet = { type: string, value: any, amount: number };

export class RouletteService extends GameEngineService {
    gameType = 'roulette';

    async play(userId: string, bets: RouletteBet[], clientSeed: string = 'default') {
        const totalAmount = bets.reduce((s, b) => s + b.amount, 0);
        if (!(await this.validateBet(userId, totalAmount))) throw new Error('Insufficient balance');
        const serverSeed = ProvablyFairService.generateServerSeed();
        const nonce = 1;
        const result = Math.floor(ProvablyFairService.generateFloat(serverSeed, clientSeed, nonce) * 37);
        await this.deductBalance(userId, totalAmount, this.gameType);
        let totalWin = 0;
        const results = bets.map(b => {
            const won = this.checkWin(b, result);
            const win = won ? b.amount * this.getMultiplier(b.type) : 0;
            totalWin += win;
            return { ...b, won, win };
        });
        const newBalance = totalWin > 0 ? await this.addWin(userId, totalWin, this.gameType) : parseFloat((await db.query('SELECT balance FROM users WHERE id = $1', [userId])).rows[0].balance);
        const outcomes = { result, totalWin, results };
        const provablyFair = { serverSeed, clientSeed, nonce, serverSeedHash: ProvablyFairService.hashServerSeed(serverSeed) };
        await this.logGameSession({ players: [userId], bets, outcomes, provablyFair });
        return { ...outcomes, newBalance, provablyFair };
    }

    private checkWin(b: RouletteBet, r: number) {
        if (r === 0) return b.type === 'straight' && b.value === 0;
        if (b.type === 'straight') return b.value === r;
        if (b.type === 'red') return [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36].includes(r);
        if (b.type === 'black') return [2,4,6,8,10,11,13,15,17,20,22,24,26,28,29,31,33,35].includes(r);
        if (b.type === 'even') return r % 2 === 0;
        if (b.type === 'odd') return r % 2 !== 0;
        return false;
    }

    private getMultiplier(t: string) {
        if (t === 'straight') return 36;
        if (['red', 'black', 'even', 'odd'].includes(t)) return 2;
        return 0;
    }
}
