import { GameEngineService } from '../game-engine.service';
import { ProvablyFairService } from '../provably-fair.service';
import db from '../../db';

export class CoinFlipService extends GameEngineService {
    gameType = 'coinflip';

    async play(userId: string, amount: number, choice: 'heads' | 'tails', clientSeed: string = 'default') {
        if (!(await this.validateBet(userId, amount))) throw new Error('Insufficient balance');
        const serverSeed = ProvablyFairService.generateServerSeed();
        const nonce = 1;
        const result = ProvablyFairService.generateFloat(serverSeed, clientSeed, nonce) < 0.5 ? 'heads' : 'tails';
        const won = choice === result;
        await this.deductBalance(userId, amount, this.gameType);
        const winAmount = won ? amount * 2 : 0;
        const newBalance = won ? await this.addWin(userId, winAmount, this.gameType) : parseFloat((await db.query('SELECT balance FROM users WHERE id = $1', [userId])).rows[0].balance);
        const outcomes = { result, won, winAmount };
        const provablyFair = { serverSeed, clientSeed, nonce, serverSeedHash: ProvablyFairService.hashServerSeed(serverSeed) };
        await this.logGameSession({ players: [userId], bets: [{ amount, choice }], outcomes, provablyFair });
        return { ...outcomes, newBalance, provablyFair };
    }
}
