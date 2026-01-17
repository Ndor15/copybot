import { ethers } from 'ethers';
import { TradeEvent, WalletToWatch } from './types';
import { POLYGON_RPC_URL, POLYMARKET_CTF_EXCHANGE, USDC_ADDRESS } from './constants';

// ABI minimal pour les événements Polymarket
const CTF_EXCHANGE_ABI = [
  'event OrderFilled(bytes32 indexed orderHash, address indexed maker, address indexed taker, uint256 makerAssetId, uint256 takerAssetId, uint256 makerAmountFilled, uint256 takerAmountFilled, uint256 fee)',
  'event TokenTraded(bytes32 indexed orderHash, address indexed trader, uint256 indexed tokenId, uint256 amount, uint256 price, uint8 side)',
];

const ERC20_ABI = [
  'event Transfer(address indexed from, address indexed to, uint256 value)',
];

export class PolymarketMonitor {
  private provider: ethers.JsonRpcProvider;
  private ctfExchangeContract: ethers.Contract;
  private usdcContract: ethers.Contract;
  private watchedAddresses: Set<string>;
  private listeners: Map<string, (event: TradeEvent) => void>;

  constructor() {
    this.provider = new ethers.JsonRpcProvider(POLYGON_RPC_URL);
    this.ctfExchangeContract = new ethers.Contract(
      POLYMARKET_CTF_EXCHANGE,
      CTF_EXCHANGE_ABI,
      this.provider
    );
    this.usdcContract = new ethers.Contract(
      USDC_ADDRESS,
      ERC20_ABI,
      this.provider
    );
    this.watchedAddresses = new Set();
    this.listeners = new Map();
  }

  addWallet(address: string) {
    const checksumAddress = ethers.getAddress(address);
    this.watchedAddresses.add(checksumAddress.toLowerCase());
    console.log(`📍 Monitoring wallet: ${checksumAddress}`);
  }

  removeWallet(address: string) {
    const checksumAddress = ethers.getAddress(address);
    this.watchedAddresses.delete(checksumAddress.toLowerCase());
    console.log(`🛑 Stopped monitoring wallet: ${checksumAddress}`);
  }

  onTrade(callback: (event: TradeEvent) => void) {
    const id = Math.random().toString(36);
    this.listeners.set(id, callback);
    return () => this.listeners.delete(id);
  }

  private emitTradeEvent(event: TradeEvent) {
    this.listeners.forEach(callback => callback(event));
  }

  async startMonitoring() {
    console.log('🚀 Starting Polymarket monitor on Polygon...');

    // Monitorer les événements OrderFilled
    this.ctfExchangeContract.on('OrderFilled', async (
      orderHash,
      maker,
      taker,
      makerAssetId,
      takerAssetId,
      makerAmountFilled,
      takerAmountFilled,
      fee,
      event
    ) => {
      const makerLower = maker.toLowerCase();
      const takerLower = taker.toLowerCase();

      // Vérifier si un des wallets suivis est impliqué
      if (this.watchedAddresses.has(makerLower) || this.watchedAddresses.has(takerLower)) {
        const watchedAddress = this.watchedAddresses.has(makerLower) ? maker : taker;
        const side = this.watchedAddresses.has(makerLower) ? 'SELL' : 'BUY';

        const tradeEvent: TradeEvent = {
          id: `${event.log.transactionHash}-${event.log.index}`,
          walletAddress: watchedAddress,
          txHash: event.log.transactionHash,
          timestamp: Date.now(),
          market: `Market-${makerAssetId.toString()}`,
          outcome: side === 'BUY' ? makerAssetId.toString() : takerAssetId.toString(),
          amount: ethers.formatUnits(side === 'BUY' ? takerAmountFilled : makerAmountFilled, 6),
          side,
          status: 'DETECTED',
        };

        console.log('🔔 New trade detected:', tradeEvent);
        this.emitTradeEvent(tradeEvent);
      }
    });

    // Monitorer les transferts USDC vers/depuis les wallets suivis
    this.usdcContract.on('Transfer', async (from, to, value, event) => {
      const fromLower = from.toLowerCase();
      const toLower = to.toLowerCase();

      // Vérifier si un wallet suivi envoie ou reçoit de l'USDC vers Polymarket
      if (
        (this.watchedAddresses.has(fromLower) && toLower === POLYMARKET_CTF_EXCHANGE.toLowerCase()) ||
        (this.watchedAddresses.has(toLower) && fromLower === POLYMARKET_CTF_EXCHANGE.toLowerCase())
      ) {
        const watchedAddress = this.watchedAddresses.has(fromLower) ? from : to;
        const side = this.watchedAddresses.has(fromLower) ? 'BUY' : 'SELL';

        console.log(`💰 USDC ${side === 'BUY' ? 'sent to' : 'received from'} Polymarket by ${watchedAddress}: ${ethers.formatUnits(value, 6)} USDC`);
      }
    });

    console.log('✅ Monitor started successfully');
  }

  stopMonitoring() {
    this.ctfExchangeContract.removeAllListeners();
    this.usdcContract.removeAllListeners();
    this.listeners.clear();
    console.log('🛑 Monitor stopped');
  }

  async getWalletHistory(address: string, fromBlock: number = -10000): Promise<TradeEvent[]> {
    const checksumAddress = ethers.getAddress(address);
    const currentBlock = await this.provider.getBlockNumber();
    const startBlock = Math.max(0, currentBlock + fromBlock);

    const events: TradeEvent[] = [];

    try {
      // Récupérer les événements OrderFilled
      const filter = this.ctfExchangeContract.filters.OrderFilled();
      const logs = await this.ctfExchangeContract.queryFilter(filter, startBlock, currentBlock);

      for (const log of logs) {
        const event = log as any;
        if (!event.args) continue;

        const { maker, taker, makerAmountFilled, takerAmountFilled } = event.args;
        const makerLower = maker.toLowerCase();
        const takerLower = taker.toLowerCase();
        const addressLower = checksumAddress.toLowerCase();

        if (makerLower === addressLower || takerLower === addressLower) {
          const side = makerLower === addressLower ? 'SELL' : 'BUY';
          const block = await event.getBlock();

          events.push({
            id: `${event.transactionHash}-${event.index}`,
            walletAddress: checksumAddress,
            txHash: event.transactionHash,
            timestamp: block.timestamp * 1000,
            market: `Market-${event.args.makerAssetId.toString()}`,
            outcome: event.args.makerAssetId.toString(),
            amount: ethers.formatUnits(side === 'BUY' ? takerAmountFilled : makerAmountFilled, 6),
            side,
            status: 'COMPLETED',
          });
        }
      }
    } catch (error) {
      console.error('Error fetching wallet history:', error);
    }

    return events.sort((a, b) => b.timestamp - a.timestamp);
  }
}

// Instance singleton
let monitorInstance: PolymarketMonitor | null = null;

export function getMonitorInstance(): PolymarketMonitor {
  if (!monitorInstance) {
    monitorInstance = new PolymarketMonitor();
  }
  return monitorInstance;
}
