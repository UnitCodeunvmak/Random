import { GameEngineService } from '../game-engine.service';
import { ProvablyFairService } from '../provably-fair.service';

export class PlinkoService extends GameEngineService {
    gameType = 'plinko';

    async play(userId: string, amount: number, risk: 'low' | 'medium' | 'high', rows: number = 8, clientSeed: string = 'default') {
        if (!(await this.validateBet(userId, amount))) throw new Error('Insufficient balance');
        await this.deductBalance(userId, amount, this.gameType);
        const serverSeed = ProvablyFairService.generateServerSeed();
        const path = [];
        for (let i = 0; i < rows; i++) {
            path.push(ProvablyFairService.generateFloat(serverSeed, clientSeed, i) > 0.5 ? 'right' : 'left');
        }
        const rightMoves = path.filter(p => p === 'right').length;
        const multiplier = this.getMultiplier(risk, rows, rightMoves);
        const winAmount = amount * multiplier;
        const newBalance = await this.addWin(userId, winAmount, this.gameType);
        return { path, multiplier, winAmount, newBalance, provablyFair: { serverSeedHash: ProvablyFairService.hashServerSeed(serverSeed) } };
    }

    private getMultiplier(risk: string, rows: number, index: number) {
        // Dummy multiplier logic
        const mults: any = { low: [5, 2, 1.1, 1, 1.1, 2, 5] }; // Simplified
        return mults.low[index % mults.low.length];
    }
}
