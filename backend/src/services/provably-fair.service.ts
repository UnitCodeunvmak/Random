import * as crypto from 'crypto';
export class ProvablyFairService {
    static generateServerSeed = () => crypto.randomBytes(32).toString('hex');
    static hashServerSeed = (s: string) => crypto.createHash('sha256').update(s).digest('hex');
    static generateFloat = (s: string, c: string, n: number) => {
        const hash = crypto.createHash('sha256').update(`${s}:${c}:${n}`).digest('hex');
        return parseInt(hash.substring(0, 8), 16) / 0xffffffff;
    };
    static generateCrashPoint = (s: string, c: string, n: number) => {
        const float = ProvablyFairService.generateFloat(s, c, n);
        return Math.max(1, Math.floor((0.97 / (1 - float)) * 100) / 100);
    };
}
