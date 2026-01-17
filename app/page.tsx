'use client';

import { useState } from 'react';
import { WalletManager } from '@/components/WalletManager';
import { TradeHistory } from '@/components/TradeHistory';
import { MonitorControl } from '@/components/MonitorControl';
import { ConfigPanel } from '@/components/ConfigPanel';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'wallets' | 'trades' | 'config'>('wallets');

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Polymarket Copy Trading Bot
          </h1>
          <p className="text-gray-300">
            Automatically copy trades from top Polymarket traders
          </p>
        </div>

        {/* Monitor Control */}
        <MonitorControl />

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('wallets')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'wallets'
                ? 'bg-purple-600 text-white shadow-lg'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            Tracked Wallets
          </button>
          <button
            onClick={() => setActiveTab('trades')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'trades'
                ? 'bg-purple-600 text-white shadow-lg'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            Trade History
          </button>
          <button
            onClick={() => setActiveTab('config')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'config'
                ? 'bg-purple-600 text-white shadow-lg'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            Configuration
          </button>
        </div>

        {/* Content */}
        <div className="bg-gray-800 rounded-xl shadow-2xl p-6">
          {activeTab === 'wallets' && <WalletManager />}
          {activeTab === 'trades' && <TradeHistory />}
          {activeTab === 'config' && <ConfigPanel />}
        </div>
      </div>
    </div>
  );
}
