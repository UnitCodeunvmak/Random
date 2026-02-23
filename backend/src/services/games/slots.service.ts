import { GameEngineService } from '../game-engine.service';
import { ProvablyFairService } from '../provably-fair.service';
import db from '../../db';

export class SlotsService extends GameEngineService {
    gameType = 'slots';
    symbols = ['🍒', '🍋', '🔔', '💎', '7️⃣'];

    async play(userId: string, amount: number, clientSeed: string = 'default') {
        if (!(await this.validateBet(userId, amount))) throw new Error('Insufficient balance');
        const serverSeed = ProvablyFairService.generateServerSeed();
        const nonce = 1;
        const reels = [0, 1, 2].map(i => this.symbols[Math.floor(ProvablyFairService.generateFloat(serverSeed, clientSeed, nonce + i) * this.symbols.length)]);
        await this.deductBalance(userId, amount, this.gameType);
        let mult = 0;
        if (reels[0] === reels[1] && reels[1] === reels[2]) mult = reels[0] === '7️⃣' ? 50 : 10;
        else if (reels[0] === reels[1] || reels[1] === reels[2] || reels[0] === reels[2]) mult = 2;
        const winAmount = amount * mult;
        const newBalance = winAmount > 0 ? await this.addWin(userId, winAmount, this.gameType) : parseFloat((await db.query('SELECT balance FROM users WHERE id = $1', [userId])).rows[0].balance);
        const provablyFair = { serverSeed, clientSeed, nonce, serverSeedHash: ProvablyFairService.hashServerSeed(serverSeed) };
        await this.logGameSession({ players: [userId], bets: [amount], outcomes: { reels, winAmount }, provablyFair });
        return { reels, winAmount, newBalance, provablyFair };
    }
}
