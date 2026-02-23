import React from 'react';
import { useTheme } from '../../contexts/ThemeContext';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { theme } = useTheme();

    return (
        <div className={`min-h-screen bg-slate-950 text-white transition-colors duration-500 ${theme}`}>
            <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <h1 className="text-2xl font-black bg-gradient-to-r from-neon-pink to-neon-cyan bg-clip-text text-transparent">
                        SERVER CASINO
                    </h1>
                    <nav className="flex gap-6">
                        <button className="hover:text-neon-cyan">Games</button>
                        <button className="hover:text-neon-pink">Leaderboard</button>
                        <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center cursor-pointer">
                            👤
                        </div>
                    </nav>
                </div>
            </header>
            <main className="container mx-auto py-8 px-4">
                {children}
            </main>
        </div>
    );
};
