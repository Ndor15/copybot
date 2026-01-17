import { walletOps, tradeOps } from './db';
import { polymarketService, Trade } from './polymarket';

export class WalletMonitor {
  private isRunning = false;
  private lastCheckedTrades: Map<string, string> = new Map();
  private checkInterval = 5000; // 5 seconds for fast copying
  private intervalId?: NodeJS.Timeout;

  async start(): Promise<void> {
    if (this.isRunning) {
      console.log('Monitor already running');
      return;
    }

    this.isRunning = true;
    console.log('Starting wallet monitor...');

    this.intervalId = setInterval(() => {
      this.checkWallets().catch(console.error);
    }, this.checkInterval);

    // Run immediately
    await this.checkWallets();
  }

  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = undefined;
    }
    this.isRunning = false;
    console.log('Wallet monitor stopped');
  }

  private async checkWallets(): Promise<void> {
    const activeWallets = walletOps.getActive();

    for (const wallet of activeWallets) {
      try {
        await this.checkWalletTrades(wallet.address);
      } catch (error) {
        console.error(`Error checking wallet ${wallet.address}:`, error);
      }
    }
  }

  private async checkWalletTrades(walletAddress: string): Promise<void> {
    const trades = await polymarketService.getRecentTrades(walletAddress, 10);

    if (trades.length === 0) {
      return;
    }

    // Get the most recent trade ID we've seen for this wallet
    const lastSeenId = this.lastCheckedTrades.get(walletAddress);
    const newTrades: Trade[] = [];

    for (const trade of trades) {
      if (lastSeenId && trade.id === lastSeenId) {
        break; // We've reached trades we've already processed
      }
      newTrades.push(trade);
    }

    if (newTrades.length > 0) {
      // Update last seen trade
      this.lastCheckedTrades.set(walletAddress, trades[0].id);

      // Process new trades (in reverse order, oldest first)
      for (const trade of newTrades.reverse()) {
        await this.copyTrade(walletAddress, trade);
      }
    }
  }

  private async copyTrade(walletAddress: string, trade: Trade): Promise<void> {
    console.log(`New trade detected from ${walletAddress}:`, {
      market: trade.market,
      side: trade.side,
      size: trade.size,
      price: trade.price,
    });

    // Record the trade in database
    const copiedTrade = tradeOps.create({
      wallet_address: walletAddress,
      market_id: trade.market,
      outcome: trade.outcome,
      side: trade.side,
      original_size: parseFloat(trade.size),
      original_price: parseFloat(trade.price),
      copied_size: null,
      copied_price: null,
      original_tx_hash: trade.transaction_hash || null,
      copied_tx_hash: null,
      status: 'copying',
      error_message: null,
      executed_at: null,
    });

    try {
      // Execute the copy trade
      const result = await polymarketService.placeOrder(
        trade.asset_id,
        trade.side,
        parseFloat(trade.price),
        parseFloat(trade.size)
      );

      if (result.success) {
        tradeOps.updateCopied(
          copiedTrade.id,
          parseFloat(trade.size),
          parseFloat(trade.price),
          result.txHash || result.orderId || 'unknown'
        );
        console.log(`✓ Successfully copied trade from ${walletAddress}`);
      } else {
        tradeOps.updateStatus(copiedTrade.id, 'failed', result.error);
        console.error(`✗ Failed to copy trade: ${result.error}`);
      }
    } catch (error: any) {
      tradeOps.updateStatus(copiedTrade.id, 'failed', error.message);
      console.error(`✗ Error copying trade:`, error);
    }
  }

  isActive(): boolean {
    return this.isRunning;
  }

  setCheckInterval(ms: number): void {
    this.checkInterval = ms;
    if (this.isRunning) {
      this.stop();
      this.start();
    }
  }
}

export const walletMonitor = new WalletMonitor();
