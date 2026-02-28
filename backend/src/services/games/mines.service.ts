import { GameEngineService } from '../game-engine.service';
import { ProvablyFairService } from '../provably-fair.service';

export class MinesService extends GameEngineService {
    gameType = 'mines';

    async start(userId: string, amount: number, mineCount: number, clientSeed: string = 'default') {
        if (!(await this.validateBet(userId, amount))) throw new Error('Insufficient balance');
        await this.deductBalance(userId, amount, this.gameType);
        const serverSeed = ProvablyFairService.generateServerSeed();
        const mines = this.generateMines(serverSeed, clientSeed, 1, mineCount);
        return {
            mineCount,
            revealed: [],
            status: 'playing',
            provablyFair: { serverSeedHash: ProvablyFairService.hashServerSeed(serverSeed) },
            // In a real implementation, 'mines' would be stored in a temporary session (Redis)
            _secret_mines: mines
        };
    }

    private generateMines(s: string, c: string, n: number, count: number) {
        const positions = Array.from({ length: 25 }, (_, i) => i);
        for (let i = positions.length - 1; i > 0; i--) {
            const j = Math.floor(ProvablyFairService.generateFloat(s, c, n + i) * (i + 1));
            [positions[i], positions[j]] = [positions[j], positions[i]];
        }
        return positions.slice(0, count);
    }
}
