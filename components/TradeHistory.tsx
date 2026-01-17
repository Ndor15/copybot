'use client';

import { TradeEvent } from '@/lib/types';

interface TradeHistoryProps {
  trades: TradeEvent[];
  onClear: () => void;
}

export function TradeHistory({ trades, onClear }: TradeHistoryProps) {
  const getStatusColor = (status: TradeEvent['status']) => {
    switch (status) {
      case 'DETECTED':
        return 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300';
      case 'COPYING':
        return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300';
      case 'COMPLETED':
        return 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300';
      case 'FAILED':
        return 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300';
      default:
        return 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300';
    }
  };

  if (trades.length === 0) {
    return (
      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-8 text-center">
        <p className="text-zinc-500 dark:text-zinc-400">
          No trades detected yet. Trades will appear here when detected.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Trade History ({trades.length})
        </h2>
        <button
          onClick={onClear}
          className="text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
        >
          Clear History
        </button>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {trades.map((trade) => (
          <div
            key={trade.id}
            className="p-4 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-200 dark:border-zinc-800"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(trade.status)}`}>
                    {trade.status}
                  </span>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    trade.side === 'BUY'
                      ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300'
                      : 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'
                  }`}>
                    {trade.side}
                  </span>
                </div>

                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-zinc-500 dark:text-zinc-400">Wallet:</span>
                    <span className="font-mono text-zinc-900 dark:text-zinc-50">
                      {trade.walletAddress.slice(0, 6)}...{trade.walletAddress.slice(-4)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-zinc-500 dark:text-zinc-400">Market:</span>
                    <span className="text-zinc-900 dark:text-zinc-50">{trade.market}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-zinc-500 dark:text-zinc-400">Amount:</span>
                    <span className="text-zinc-900 dark:text-zinc-50 font-medium">
                      ${parseFloat(trade.amount).toFixed(2)} USDC
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-zinc-500 dark:text-zinc-400">Time:</span>
                    <span className="text-zinc-900 dark:text-zinc-50">
                      {new Date(trade.timestamp).toLocaleString()}
                    </span>
                  </div>

                  {trade.txHash && (
                    <div className="flex items-center gap-2">
                      <span className="text-zinc-500 dark:text-zinc-400">Tx:</span>
                      <a
                        href={`https://polygonscan.com/tx/${trade.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {trade.txHash.slice(0, 6)}...{trade.txHash.slice(-4)}
                      </a>
                    </div>
                  )}

                  {trade.error && (
                    <div className="text-red-600 dark:text-red-400 text-xs mt-2">
                      Error: {trade.error}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
