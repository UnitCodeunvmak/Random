import { GameEngineService } from '../game-engine.service';
import { ProvablyFairService } from '../provably-fair.service';
import db from '../../db';

export class DiceService extends GameEngineService {
    gameType = 'dice';

    async play(userId: string, amount: number, target: number, condition: 'over' | 'under', clientSeed: string = 'default') {
        if (!(await this.validateBet(userId, amount))) throw new Error('Insufficient balance');
        const serverSeed = ProvablyFairService.generateServerSeed();
        const nonce = 1;
        const result = Math.floor(ProvablyFairService.generateFloat(serverSeed, clientSeed, nonce) * 10000) / 100;
        const won = condition === 'over' ? result > target : result < target;
        const probability = condition === 'over' ? (100 - target) : target;
        const multiplier = 99 / probability;
        await this.deductBalance(userId, amount, this.gameType);
        const winAmount = won ? amount * multiplier : 0;
        const newBalance = won ? await this.addWin(userId, winAmount, this.gameType) : parseFloat((await db.query('SELECT balance FROM users WHERE id = $1', [userId])).rows[0].balance);
        const outcomes = { result, won, winAmount };
        const provablyFair = { serverSeed, clientSeed, nonce, serverSeedHash: ProvablyFairService.hashServerSeed(serverSeed) };
        await this.logGameSession({ players: [userId], bets: [{ amount, target, condition }], outcomes, provablyFair });
        return { ...outcomes, newBalance, provablyFair };
    }
}
