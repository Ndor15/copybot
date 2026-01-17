'use client';

import { WalletToWatch } from '@/lib/types';

interface WalletListProps {
  wallets: WalletToWatch[];
  onToggle: (address: string) => void;
  onRemove: (address: string) => void;
}

export function WalletList({ wallets, onToggle, onRemove }: WalletListProps) {
  if (wallets.length === 0) {
    return (
      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-8 text-center">
        <p className="text-zinc-500 dark:text-zinc-400">
          No wallets added yet. Add a wallet to start copy trading.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
      <h2 className="text-lg font-semibold mb-4 text-zinc-900 dark:text-zinc-50">
        Watched Wallets ({wallets.length})
      </h2>

      <div className="space-y-3">
        {wallets.map((wallet) => (
          <div
            key={wallet.address}
            className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-950 rounded-lg border border-zinc-200 dark:border-zinc-800"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                {wallet.nickname && (
                  <span className="font-medium text-zinc-900 dark:text-zinc-50">
                    {wallet.nickname}
                  </span>
                )}
                <span
                  className={`font-mono text-sm ${
                    wallet.nickname ? 'text-zinc-500 dark:text-zinc-400' : 'text-zinc-900 dark:text-zinc-50'
                  } truncate`}
                >
                  {wallet.address}
                </span>
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Added {new Date(wallet.addedAt).toLocaleDateString()}
              </div>
            </div>

            <div className="flex items-center gap-2 ml-4">
              <button
                onClick={() => onToggle(wallet.address)}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                  wallet.enabled
                    ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300'
                    : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-400'
                }`}
              >
                {wallet.enabled ? 'Enabled' : 'Disabled'}
              </button>

              <button
                onClick={() => onRemove(wallet.address)}
                className="px-3 py-1 rounded-md text-sm font-medium bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-800 transition-colors"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
