'use client';

import { useState, useEffect, useCallback } from 'react';
import { WalletToWatch, TradeEvent, CopySettings } from '../types';
import { DEFAULT_SETTINGS } from '../constants';

const STORAGE_KEYS = {
  WALLETS: 'polymarket_wallets_to_watch',
  SETTINGS: 'polymarket_copy_settings',
  TRADES: 'polymarket_trade_history',
};

export function useCopyBot() {
  const [watchedWallets, setWatchedWallets] = useState<WalletToWatch[]>([]);
  const [settings, setSettings] = useState<CopySettings>(DEFAULT_SETTINGS);
  const [tradeHistory, setTradeHistory] = useState<TradeEvent[]>([]);
  const [isMonitoring, setIsMonitoring] = useState(false);

  // Charger les données depuis le localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const savedWallets = localStorage.getItem(STORAGE_KEYS.WALLETS);
    if (savedWallets) {
      setWatchedWallets(JSON.parse(savedWallets));
    }

    const savedSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }

    const savedTrades = localStorage.getItem(STORAGE_KEYS.TRADES);
    if (savedTrades) {
      setTradeHistory(JSON.parse(savedTrades));
    }
  }, []);

  // Sauvegarder les wallets
  useEffect(() => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.WALLETS, JSON.stringify(watchedWallets));
  }, [watchedWallets]);

  // Sauvegarder les paramètres
  useEffect(() => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  // Sauvegarder l'historique
  useEffect(() => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.TRADES, JSON.stringify(tradeHistory));
  }, [tradeHistory]);

  const addWallet = useCallback((address: string, nickname?: string) => {
    const newWallet: WalletToWatch = {
      address: address.toLowerCase(),
      nickname,
      enabled: true,
      addedAt: Date.now(),
    };

    setWatchedWallets(prev => {
      // Vérifier si le wallet n'existe pas déjà
      if (prev.some(w => w.address.toLowerCase() === address.toLowerCase())) {
        return prev;
      }
      return [...prev, newWallet];
    });
  }, []);

  const removeWallet = useCallback((address: string) => {
    setWatchedWallets(prev =>
      prev.filter(w => w.address.toLowerCase() !== address.toLowerCase())
    );
  }, []);

  const toggleWallet = useCallback((address: string) => {
    setWatchedWallets(prev =>
      prev.map(w =>
        w.address.toLowerCase() === address.toLowerCase()
          ? { ...w, enabled: !w.enabled }
          : w
      )
    );
  }, []);

  const updateSettings = useCallback((newSettings: Partial<CopySettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  const addTradeEvent = useCallback((trade: TradeEvent) => {
    setTradeHistory(prev => [trade, ...prev].slice(0, 100)); // Garder les 100 derniers trades
  }, []);

  const updateTradeStatus = useCallback((
    tradeId: string,
    status: TradeEvent['status'],
    error?: string
  ) => {
    setTradeHistory(prev =>
      prev.map(trade =>
        trade.id === tradeId
          ? { ...trade, status, error }
          : trade
      )
    );
  }, []);

  const clearTradeHistory = useCallback(() => {
    setTradeHistory([]);
  }, []);

  const startMonitoring = useCallback(() => {
    setIsMonitoring(true);
  }, []);

  const stopMonitoring = useCallback(() => {
    setIsMonitoring(false);
  }, []);

  const enabledWallets = watchedWallets.filter(w => w.enabled);

  return {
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
  };
}
