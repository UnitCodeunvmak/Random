import { GameEngineService } from '../game-engine.service';
import { ProvablyFairService } from '../provably-fair.service';
import db from '../../db';

export class BlackjackService extends GameEngineService {
    gameType = 'blackjack';

    private getCardValue(rank: string) {
        if (['J', 'Q', 'K'].includes(rank)) return 10;
        if (rank === 'A') return 11;
        return parseInt(rank);
    }

    private calculateHand(hand: any[]) {
        let val = hand.reduce((s, c) => s + this.getCardValue(c.rank), 0);
        let aces = hand.filter(c => c.rank === 'A').length;
        while (val > 21 && aces > 0) { val -= 10; aces--; }
        return val;
    }

    async start(userId: string, amount: number, clientSeed: string = 'default') {
        if (!(await this.validateBet(userId, amount))) throw new Error('Insufficient balance');
        await this.deductBalance(userId, amount, this.gameType);
        const serverSeed = ProvablyFairService.generateServerSeed();
        const deck = this.getShuffledDeck(serverSeed, clientSeed, 1);
        const playerHand = [deck[0], deck[2]];
        const dealerHand = [deck[1], deck[3]];
        return {
            playerHand,
            dealerHand: [dealerHand[0], { hidden: true }],
            playerValue: this.calculateHand(playerHand),
            deck: deck.slice(4),
            provablyFair: { serverSeedHash: ProvablyFairService.hashServerSeed(serverSeed) }
        };
    }

    private getShuffledDeck(s: string, c: string, n: number) {
        const suits = ['H', 'D', 'C', 'S'];
        const ranks = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
        let deck = suits.flatMap(suit => ranks.map(rank => ({ suit, rank })));
        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(ProvablyFairService.generateFloat(s, c, n + i) * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }
        return deck;
    }
}
