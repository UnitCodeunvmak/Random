import { GameEngineService } from '../game-engine.service';
import { ProvablyFairService } from '../provably-fair.service';
import db from '../../db';

export class WheelService extends GameEngineService {
    gameType = 'wheel';
    multipliers = [1.5, 2, 0, 3, 5, 0, 2, 10, 0, 2];

    async play(userId: string, amount: number, clientSeed: string = 'default') {
        if (!(await this.validateBet(userId, amount))) throw new Error('Insufficient balance');
        const serverSeed = ProvablyFairService.generateServerSeed();
        const nonce = 1;
        const index = Math.floor(ProvablyFairService.generateFloat(serverSeed, clientSeed, nonce) * this.multipliers.length);
        const mult = this.multipliers[index];
        await this.deductBalance(userId, amount, this.gameType);
        const winAmount = amount * mult;
        const newBalance = winAmount > 0 ? await this.addWin(userId, winAmount, this.gameType) : parseFloat((await db.query('SELECT balance FROM users WHERE id = $1', [userId])).rows[0].balance);
        const provablyFair = { serverSeed, clientSeed, nonce, serverSeedHash: ProvablyFairService.hashServerSeed(serverSeed) };
        await this.logGameSession({ players: [userId], bets: [amount], outcomes: { index, winAmount }, provablyFair });
        return { index, winAmount, newBalance, provablyFair };
    }
}
