'use client';

import { CopySettings } from '@/lib/types';

interface SettingsPanelProps {
  settings: CopySettings;
  onUpdate: (settings: Partial<CopySettings>) => void;
}

export function SettingsPanel({ settings, onUpdate }: SettingsPanelProps) {
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
      <h2 className="text-lg font-semibold mb-4 text-zinc-900 dark:text-zinc-50">
        Copy Trading Settings
      </h2>

      <div className="space-y-4">
        <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-950 rounded-lg">
          <div>
            <div className="font-medium text-zinc-900 dark:text-zinc-50">
              Enable Copy Trading
            </div>
            <div className="text-sm text-zinc-500 dark:text-zinc-400">
              Automatically copy trades from watched wallets
            </div>
          </div>
          <button
            onClick={() => onUpdate({ enabled: !settings.enabled })}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              settings.enabled ? 'bg-blue-600' : 'bg-zinc-300 dark:bg-zinc-700'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                settings.enabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Copy Percentage: {settings.copyPercentage}%
          </label>
          <input
            type="range"
            min="1"
            max="100"
            value={settings.copyPercentage}
            onChange={(e) => onUpdate({ copyPercentage: parseInt(e.target.value) })}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            <span>1%</span>
            <span>100%</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
              Min Amount (USDC)
            </label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={settings.minAmount}
              onChange={(e) => onUpdate({ minAmount: e.target.value })}
              className="w-full px-4 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900 dark:text-zinc-50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
              Max Amount (USDC)
            </label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={settings.maxAmount}
              onChange={(e) => onUpdate({ maxAmount: e.target.value })}
              className="w-full px-4 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900 dark:text-zinc-50"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Execution Delay: {settings.delayMs}ms
          </label>
          <input
            type="range"
            min="0"
            max="10000"
            step="100"
            value={settings.delayMs}
            onChange={(e) => onUpdate({ delayMs: parseInt(e.target.value) })}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            <span>0ms (instant)</span>
            <span>10s</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Slippage Tolerance: {settings.slippageTolerance}%
          </label>
          <input
            type="range"
            min="0.1"
            max="10"
            step="0.1"
            value={settings.slippageTolerance}
            onChange={(e) => onUpdate({ slippageTolerance: parseFloat(e.target.value) })}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            <span>0.1%</span>
            <span>10%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
