'use client';

interface MonitoringStatusProps {
  isMonitoring: boolean;
  enabledWalletCount: number;
  onToggle: () => void;
  walletConnected: boolean;
}

export function MonitoringStatus({
  isMonitoring,
  enabledWalletCount,
  onToggle,
  walletConnected,
}: MonitoringStatusProps) {
  return (
    <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-6 text-white">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold mb-2">
            Polymarket Copy Trading Bot
          </h1>
          <p className="text-blue-100">
            {isMonitoring ? (
              <>
                🟢 Monitoring {enabledWalletCount} wallet{enabledWalletCount !== 1 ? 's' : ''}
              </>
            ) : (
              <>
                🔴 Monitoring stopped
              </>
            )}
          </p>
          {!walletConnected && (
            <p className="text-yellow-200 text-sm mt-2">
              ⚠️ Connect your wallet to enable copy trading
            </p>
          )}
        </div>

        <button
          onClick={onToggle}
          disabled={!walletConnected || enabledWalletCount === 0}
          className={`px-6 py-3 rounded-lg font-medium transition-all ${
            isMonitoring
              ? 'bg-red-500 hover:bg-red-600'
              : walletConnected && enabledWalletCount > 0
              ? 'bg-green-500 hover:bg-green-600'
              : 'bg-zinc-400 cursor-not-allowed'
          }`}
        >
          {isMonitoring ? 'Stop Monitoring' : 'Start Monitoring'}
        </button>
      </div>

      {isMonitoring && (
        <div className="mt-4 flex items-center gap-2 text-sm text-blue-100">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span>Listening for trades on Polygon blockchain...</span>
        </div>
      )}
    </div>
  );
}
