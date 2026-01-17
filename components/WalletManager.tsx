'use client';

import { useEffect, useState } from 'react';

interface TrackedWallet {
  id: number;
  address: string;
  label: string | null;
  is_active: number;
  created_at: string;
}

export function WalletManager() {
  const [wallets, setWallets] = useState<TrackedWallet[]>([]);
  const [newAddress, setNewAddress] = useState('');
  const [newLabel, setNewLabel] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadWallets();
  }, []);

  const loadWallets = async () => {
    try {
      const response = await fetch('/api/wallets');
      const data = await response.json();
      if (data.success) {
        setWallets(data.wallets);
      }
    } catch (err) {
      console.error('Error loading wallets:', err);
    }
  };

  const addWallet = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/wallets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: newAddress,
          label: newLabel || undefined,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setNewAddress('');
        setNewLabel('');
        await loadWallets();
      } else {
        setError(data.error);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const removeWallet = async (id: number) => {
    if (!confirm('Are you sure you want to remove this wallet?')) return;

    try {
      const response = await fetch(`/api/wallets/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await loadWallets();
      }
    } catch (err) {
      console.error('Error removing wallet:', err);
    }
  };

  const toggleWallet = async (id: number) => {
    try {
      const response = await fetch(`/api/wallets/${id}`, {
        method: 'PATCH',
      });

      if (response.ok) {
        await loadWallets();
      }
    } catch (err) {
      console.error('Error toggling wallet:', err);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-6">Tracked Wallets</h2>

      {/* Add Wallet Form */}
      <form onSubmit={addWallet} className="mb-8 bg-gray-700 p-6 rounded-lg">
        <h3 className="text-lg font-semibold text-white mb-4">Add New Wallet</h3>
        {error && (
          <div className="mb-4 p-3 bg-red-900/50 border border-red-700 rounded text-red-200">
            {error}
          </div>
        )}
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Wallet Address *
            </label>
            <input
              type="text"
              value={newAddress}
              onChange={(e) => setNewAddress(e.target.value)}
              placeholder="0x..."
              required
              className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Label (optional)
            </label>
            <input
              type="text"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="Top trader"
              className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="mt-4 px-6 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white font-semibold rounded transition-colors"
        >
          {loading ? 'Adding...' : 'Add Wallet'}
        </button>
      </form>

      {/* Wallets List */}
      <div className="space-y-3">
        {wallets.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            No wallets tracked yet. Add one above to get started.
          </div>
        ) : (
          wallets.map((wallet) => (
            <div
              key={wallet.id}
              className="bg-gray-700 p-4 rounded-lg flex items-center justify-between"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <span
                    className={`w-3 h-3 rounded-full ${
                      wallet.is_active ? 'bg-green-500' : 'bg-gray-500'
                    }`}
                  />
                  <div>
                    <div className="text-white font-mono text-sm">
                      {wallet.address}
                    </div>
                    {wallet.label && (
                      <div className="text-gray-400 text-xs">{wallet.label}</div>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => toggleWallet(wallet.id)}
                  className={`px-4 py-2 rounded font-semibold text-sm transition-colors ${
                    wallet.is_active
                      ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
                      : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
                >
                  {wallet.is_active ? 'Pause' : 'Resume'}
                </button>
                <button
                  onClick={() => removeWallet(wallet.id)}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded font-semibold text-sm transition-colors"
                >
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
