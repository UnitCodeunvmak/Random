import React from 'react';
import { ThemeProvider } from './contexts/ThemeContext';
import { Layout } from './components/layout/Layout';

function App() {
  return (
    <ThemeProvider>
      <Layout>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl bg-slate-900 border border-neon-pink/30 animate-glow-pulse">
            <h2 className="text-xl font-bold text-neon-pink mb-4">🎰 SLOTS</h2>
            <button className="w-full py-2 bg-neon-pink text-white rounded-lg font-bold">PLAY NOW</button>
          </div>
          <div className="p-6 rounded-xl bg-slate-900 border border-neon-cyan/30">
            <h2 className="text-xl font-bold text-neon-cyan mb-4">🎲 DICE</h2>
            <button className="w-full py-2 bg-neon-cyan text-black rounded-lg font-bold">PLAY NOW</button>
          </div>
          <div className="p-6 rounded-xl bg-slate-900 border border-neon-purple/30">
            <h2 className="text-xl font-bold text-neon-purple mb-4">📈 CRASH</h2>
            <button className="w-full py-2 bg-neon-purple text-white rounded-lg font-bold">PLAY NOW</button>
          </div>
        </div>
      </Layout>
    </ThemeProvider>
  );
}

export default App;
