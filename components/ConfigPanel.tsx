'use client';

import { useState } from 'react';

export function ConfigPanel() {
  const [privateKey, setPrivateKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [showKey, setShowKey] = useState(false);

  const saveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setLoading(true);

    try {
      const response = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ privateKey }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(true);
        setPrivateKey('');
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setError(data.error);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-6">Configuration</h2>

      <div className="space-y-6">
        {/* Trading Wallet Config */}
        <div className="bg-gray-700 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-white mb-4">Trading Wallet</h3>
          <p className="text-gray-300 text-sm mb-4">
            Configure the private key of the wallet that will execute the copy trades.
            This wallet needs to have USDC on Polygon to place orders.
          </p>

          {success && (
            <div className="mb-4 p-3 bg-green-900/50 border border-green-700 rounded text-green-200">
              Configuration saved successfully!
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 bg-red-900/50 border border-red-700 rounded text-red-200">
              {error}
            </div>
          )}

          <form onSubmit={saveConfig}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Private Key *
              </label>
              <div className="relative">
                <input
                  type={showKey ? 'text' : 'password'}
                  value={privateKey}
                  onChange={(e) => setPrivateKey(e.target.value)}
                  placeholder="0x... or without 0x prefix"
                  required
                  className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 font-mono text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white text-sm"
                >
                  {showKey ? 'Hide' : 'Show'}
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-2">
                Your private key is only stored in memory and never saved to disk.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white font-semibold rounded transition-colors"
            >
              {loading ? 'Saving...' : 'Save Configuration'}
            </button>
          </form>
        </div>

        {/* Info Panel */}
        <div className="bg-gray-700 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-white mb-4">How It Works</h3>
          <div className="space-y-3 text-gray-300 text-sm">
            <div className="flex gap-3">
              <span className="text-purple-400 font-bold">1.</span>
              <p>Add wallet addresses you want to copy trades from in the "Tracked Wallets" tab.</p>
            </div>
            <div className="flex gap-3">
              <span className="text-purple-400 font-bold">2.</span>
              <p>Configure your trading wallet's private key above.</p>
            </div>
            <div className="flex gap-3">
              <span className="text-purple-400 font-bold">3.</span>
              <p>Start the monitor to begin watching for new trades.</p>
            </div>
            <div className="flex gap-3">
              <span className="text-purple-400 font-bold">4.</span>
              <p>The bot checks for new trades every 5 seconds and copies them automatically.</p>
            </div>
            <div className="flex gap-3">
              <span className="text-purple-400 font-bold">5.</span>
              <p>View all copied trades in the "Trade History" tab.</p>
            </div>
          </div>
        </div>

        {/* Warning Panel */}
        <div className="bg-yellow-900/20 border border-yellow-700 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-yellow-300 mb-3">Important Notes</h3>
          <ul className="space-y-2 text-yellow-200 text-sm list-disc list-inside">
            <li>Ensure your trading wallet has sufficient USDC balance on Polygon</li>
            <li>The bot copies trades with the same size and price as the original</li>
            <li>Network delays may affect execution timing</li>
            <li>Always test with small amounts first</li>
            <li>Keep your private key secure and never share it</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
