import { ProvablyFairService } from '../../src/services/provably-fair.service';

describe('ProvablyFairService', () => {
    test('generateFloat returns a number between 0 and 1', () => {
        const float = ProvablyFairService.generateFloat('server', 'client', 1);
        expect(float).toBeGreaterThanOrEqual(0);
        expect(float).toBeLessThan(1);
    });

    test('generateFloat is deterministic', () => {
        const f1 = ProvablyFairService.generateFloat('s', 'c', 5);
        const f2 = ProvablyFairService.generateFloat('s', 'c', 5);
        expect(f1).toBe(f2);
    });

    test('generateFloat changes with nonce', () => {
        const f1 = ProvablyFairService.generateFloat('s', 'c', 1);
        const f2 = ProvablyFairService.generateFloat('s', 'c', 2);
        expect(f1).not.toBe(f2);
    });
});
