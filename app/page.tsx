'use client';

import { useEffect, useState, useCallback } from 'react';
import { ethers } from 'ethers';
import { useCopyBot } from '@/lib/hooks/useCopyBot';
import { getMonitorInstance } from '@/lib/polymarket-monitor';
import { getExecutorInstance } from '@/lib/trade-executor';
import { WalletInput } from '@/components/WalletInput';
import { WalletList } from '@/components/WalletList';
import { SettingsPanel } from '@/components/SettingsPanel';
import { TradeHistory } from '@/components/TradeHistory';
import { MonitoringStatus } from '@/components/MonitoringStatus';
import { WalletConnect } from '@/components/WalletConnect';
import { TradeEvent } from '@/lib/types';

export default function Home() {
  const {
    watchedWallets,
    enabledWallets,
    settings,
    tradeHistory,
    isMonitoring,
    addWallet,
    removeWallet,
    toggleWallet,
    updateSettings,
    addTradeEvent,
    updateTradeStatus,
    clearTradeHistory,
    startMonitoring,
    stopMonitoring,
  } = useCopyBot();

  const [connectedWallet, setConnectedWallet] = useState<string | null>(null);
  const [monitor] = useState(() => getMonitorInstance());
  const [executor] = useState(() => getExecutorInstance());

  // Gérer la connexion/déconnexion du wallet
  const handleConnect = useCallback(async (address: string) => {
    setConnectedWallet(address);

    // Initialiser le signer pour l'executor
    if (typeof window.ethereum !== 'undefined') {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        executor.setSigner(signer);
        console.log('✅ Wallet connected and signer initialized');
      } catch (error) {
        console.error('Error initializing signer:', error);
      }
    }
  }, [executor]);

  const handleDisconnect = useCallback(() => {
    setConnectedWallet(null);
    if (isMonitoring) {
      stopMonitoring();
      monitor.stopMonitoring();
    }
  }, [isMonitoring, monitor, stopMonitoring]);

  // Gérer un nouveau trade détecté
  const handleTradeDetected = useCallback(async (trade: TradeEvent) => {
    console.log('🔔 Trade detected:', trade);
    addTradeEvent(trade);

    // Si le copy trading est activé et qu'on a un wallet connecté, copier le trade
    if (settings.enabled && connectedWallet) {
      updateTradeStatus(trade.id, 'COPYING');

      try {
        const result = await executor.copyTrade(trade, settings);

        if (result.success) {
          updateTradeStatus(trade.id, 'COMPLETED');
          console.log('✅ Trade copied successfully:', result.txHash);

          // Ajouter une notification de succès
          if (result.txHash) {
            addTradeEvent({
              ...trade,
              id: `copy-${trade.id}`,
              txHash: result.txHash,
              status: 'COMPLETED',
              timestamp: Date.now(),
            });
          }
        } else {
          updateTradeStatus(trade.id, 'FAILED', result.error);
          console.error('❌ Failed to copy trade:', result.error);
        }
      } catch (error: any) {
        updateTradeStatus(trade.id, 'FAILED', error.message);
        console.error('❌ Error copying trade:', error);
      }
    }
  }, [settings, connectedWallet, executor, addTradeEvent, updateTradeStatus]);

  // Démarrer/arrêter le monitoring
  const handleToggleMonitoring = useCallback(() => {
    if (isMonitoring) {
      monitor.stopMonitoring();
      stopMonitoring();
    } else {
      // Ajouter tous les wallets activés au monitor
      enabledWallets.forEach(wallet => {
        monitor.addWallet(wallet.address);
      });

      // Démarrer le monitoring
      monitor.startMonitoring();
      startMonitoring();

      // S'abonner aux événements de trade
      monitor.onTrade(handleTradeDetected);
    }
  }, [isMonitoring, enabledWallets, monitor, startMonitoring, stopMonitoring, handleTradeDetected]);

  // Nettoyer lors du démontage
  useEffect(() => {
    return () => {
      if (isMonitoring) {
        monitor.stopMonitoring();
      }
    };
  }, [isMonitoring, monitor]);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Header avec statut */}
          <MonitoringStatus
            isMonitoring={isMonitoring}
            enabledWalletCount={enabledWallets.length}
            onToggle={handleToggleMonitoring}
            walletConnected={!!connectedWallet}
          />

          {/* Connexion wallet */}
          <WalletConnect
            onConnect={handleConnect}
            onDisconnect={handleDisconnect}
          />

          {/* Grille principale */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Colonne gauche */}
            <div className="space-y-6">
              <WalletInput onAddWallet={addWallet} />
              <WalletList
                wallets={watchedWallets}
                onToggle={toggleWallet}
                onRemove={removeWallet}
              />
            </div>

            {/* Colonne droite */}
            <div className="space-y-6">
              <SettingsPanel
                settings={settings}
                onUpdate={updateSettings}
              />
            </div>
          </div>

          {/* Historique des trades (pleine largeur) */}
          <TradeHistory
            trades={tradeHistory}
            onClear={clearTradeHistory}
          />

          {/* Info et instructions */}
          <div className="bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800 p-6">
            <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-3">
              📚 How to use
            </h3>
            <ol className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
              <li>1. Connect your wallet (MetaMask or compatible)</li>
              <li>2. Add Polymarket wallet addresses you want to copy</li>
              <li>3. Configure your copy trading settings (percentage, limits, etc.)</li>
              <li>4. Click "Start Monitoring" to begin detecting trades</li>
              <li>5. Trades will be automatically copied based on your settings</li>
            </ol>
            <div className="mt-4 p-3 bg-yellow-100 dark:bg-yellow-900 rounded border border-yellow-300 dark:border-yellow-700">
              <p className="text-sm text-yellow-900 dark:text-yellow-100">
                ⚠️ <strong>Important:</strong> This bot monitors Polygon blockchain for Polymarket trades.
                Make sure you have enough USDC in your wallet on Polygon network.
                Trade execution is currently in simulation mode for safety.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
