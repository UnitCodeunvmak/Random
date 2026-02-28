import React, { useState } from 'react';
import axios from 'axios';

export const CashierDashboard: React.FC = () => {
    const [search, setSearch] = useState('');
    const [user, setUser] = useState<any>(null);
    const [amount, setAmount] = useState(0);
    const [reason, setReason] = useState('');

    const handleSearch = async () => {
        // Mock search logic
        const res = await axios.get(\`/api/users/search?q=\${search}\`);
        setUser(res.data[0]);
    };

    const handleAdjust = async () => {
        await axios.post('/api/cashier/adjust-balance', {
            targetUserId: user.id,
            amount,
            reason
        });
        alert('Balance adjusted!');
    };

    return (
        <div className="p-8 bg-slate-900 rounded-2xl border border-slate-800">
            <h2 className="text-3xl font-black mb-6 text-neon-cyan">CASHIER DASHBOARD</h2>
            <div className="flex gap-4 mb-8">
                <input
                    className="flex-1 bg-slate-950 border border-slate-700 p-3 rounded-lg"
                    placeholder="Search by username..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <button
                    className="bg-neon-cyan text-black px-6 rounded-lg font-bold"
                    onClick={handleSearch}
                >SEARCH</button>
            </div>

            {user && (
                <div className="space-y-4 animate-in fade-in duration-500">
                    <div className="p-4 bg-slate-950 rounded-xl border border-neon-cyan/20">
                        <p className="text-sm text-slate-400">Target User</p>
                        <p className="text-xl font-bold">{user.username}</p>
                        <p className="text-neon-cyan font-mono">Balance: \${user.balance}</p>
                    </div>
                    <input
                        type="number"
                        className="w-full bg-slate-950 border border-slate-700 p-3 rounded-lg"
                        placeholder="Amount (+/-)"
                        onChange={(e) => setAmount(Number(e.target.value))}
                    />
                    <textarea
                        className="w-full bg-slate-950 border border-slate-700 p-3 rounded-lg"
                        placeholder="Reason for adjustment..."
                        onChange={(e) => setReason(e.target.value)}
                    />
                    <button
                        className="w-full bg-neon-pink text-white py-4 rounded-xl font-bold shadow-lg shadow-neon-pink/20"
                        onClick={handleAdjust}
                    >SUBMIT ADJUSTMENT</button>
                </div>
            )}
        </div>
    );
};
