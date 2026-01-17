'use client';

import { useEffect, useState } from 'react';

interface CopiedTrade {
  id: number;
  wallet_address: string;
  market_id: string;
  outcome: string;
  side: string;
  original_size: number;
  original_price: number;
  copied_size: number | null;
  copied_price: number | null;
  original_tx_hash: string | null;
  copied_tx_hash: string | null;
  status: 'pending' | 'copying' | 'success' | 'failed';
  error_message: string | null;
  created_at: string;
  executed_at: string | null;
}

export function TradeHistory() {
  const [trades, setTrades] = useState<CopiedTrade[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTrades();
    const interval = setInterval(loadTrades, 3000); // Refresh every 3 seconds
    return () => clearInterval(interval);
  }, []);

  const loadTrades = async () => {
    try {
      const response = await fetch('/api/trades?limit=100');
      const data = await response.json();
      if (data.success) {
        setTrades(data.trades);
      }
    } catch (err) {
      console.error('Error loading trades:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: CopiedTrade['status']) => {
    const colors = {
      pending: 'bg-yellow-900/50 text-yellow-300 border-yellow-700',
      copying: 'bg-blue-900/50 text-blue-300 border-blue-700',
      success: 'bg-green-900/50 text-green-300 border-green-700',
      failed: 'bg-red-900/50 text-red-300 border-red-700',
    };

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${colors[status]}`}>
        {status.toUpperCase()}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const shortenAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const shortenHash = (hash: string) => {
    return `${hash.slice(0, 8)}...${hash.slice(-6)}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-400">Loading trades...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white">Trade History</h2>
        <div className="text-gray-400 text-sm">
          {trades.length} total trades
        </div>
      </div>

      {trades.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          No trades copied yet. The bot will start copying once you add wallets and start monitoring.
        </div>
      ) : (
        <div className="space-y-4">
          {trades.map((trade) => (
            <div
              key={trade.id}
              className="bg-gray-700 p-5 rounded-lg border border-gray-600"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    {getStatusBadge(trade.status)}
                    <span className={`px-3 py-1 rounded text-xs font-semibold ${
                      trade.side === 'BUY'
                        ? 'bg-green-900/30 text-green-300'
                        : 'bg-red-900/30 text-red-300'
                    }`}>
                      {trade.side}
                    </span>
                  </div>
                  <div className="text-white font-semibold">
                    {trade.outcome}
                  </div>
                  <div className="text-gray-400 text-sm font-mono">
                    From: {shortenAddress(trade.wallet_address)}
                  </div>
                </div>
                <div className="text-right text-sm">
                  <div className="text-gray-400">{formatDate(trade.created_at)}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <div className="text-gray-400">Original Size</div>
                  <div className="text-white font-semibold">{trade.original_size}</div>
                </div>
                <div>
                  <div className="text-gray-400">Original Price</div>
                  <div className="text-white font-semibold">${trade.original_price.toFixed(4)}</div>
                </div>
                <div>
                  <div className="text-gray-400">Copied Size</div>
                  <div className="text-white font-semibold">
                    {trade.copied_size || 'N/A'}
                  </div>
                </div>
                <div>
                  <div className="text-gray-400">Copied Price</div>
                  <div className="text-white font-semibold">
                    {trade.copied_price ? `$${trade.copied_price.toFixed(4)}` : 'N/A'}
                  </div>
                </div>
              </div>

              {trade.copied_tx_hash && (
                <div className="mt-3 pt-3 border-t border-gray-600">
                  <div className="text-xs text-gray-400">
                    TX: <span className="text-purple-400 font-mono">{shortenHash(trade.copied_tx_hash)}</span>
                  </div>
                </div>
              )}

              {trade.error_message && (
                <div className="mt-3 p-2 bg-red-900/20 border border-red-700 rounded">
                  <div className="text-xs text-red-300">{trade.error_message}</div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
