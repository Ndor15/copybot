import { ClobClient, Side } from '@polymarket/clob-client';
import { ethers } from 'ethers';
import axios from 'axios';

const POLYMARKET_API = 'https://clob.polymarket.com';
const POLYMARKET_GRAPH_API = 'https://gamma-api.polymarket.com';

export interface Order {
  id: string;
  market: string;
  asset_id: string;
  owner: string;
  outcome: string;
  side: 'BUY' | 'SELL';
  size: string;
  price: string;
  original_size: string;
  associate_trades?: any[];
  status: string;
  created_at: string;
  maker_address: string;
}

export interface Trade {
  id: string;
  market: string;
  asset_id: string;
  side: 'BUY' | 'SELL';
  size: string;
  price: string;
  status: string;
  timestamp: number;
  trader_address: string;
  transaction_hash?: string;
  outcome: string;
}

export interface MarketData {
  id: string;
  question: string;
  description: string;
  outcomes: string[];
  outcome_prices: string[];
  active: boolean;
  closed: boolean;
  tokens: {
    outcome: string;
    token_id: string;
    winner: boolean;
  }[];
}

export class PolymarketService {
  private provider: ethers.JsonRpcProvider;
  private clobClient?: ClobClient;

  constructor(rpcUrl: string = 'https://polygon-rpc.com') {
    this.provider = new ethers.JsonRpcProvider(rpcUrl);
  }

  async initializeClobClient(privateKey: string): Promise<void> {
    if (!privateKey.startsWith('0x')) {
      privateKey = '0x' + privateKey;
    }

    const wallet = new ethers.Wallet(privateKey, this.provider);
    const chainId = (await this.provider.getNetwork()).chainId;

    this.clobClient = new ClobClient(
      POLYMARKET_API,
      Number(chainId),
      wallet as any
    );
  }

  async getRecentOrders(walletAddress: string, limit: number = 20): Promise<Order[]> {
    try {
      const response = await axios.get(`${POLYMARKET_API}/orders`, {
        params: {
          maker: walletAddress.toLowerCase(),
          limit,
        },
      });
      return response.data || [];
    } catch (error) {
      console.error('Error fetching orders:', error);
      return [];
    }
  }

  async getRecentTrades(walletAddress: string, limit: number = 20): Promise<Trade[]> {
    try {
      const response = await axios.get(`${POLYMARKET_API}/trades`, {
        params: {
          maker: walletAddress.toLowerCase(),
          limit,
        },
      });
      return response.data || [];
    } catch (error) {
      console.error('Error fetching trades:', error);
      return [];
    }
  }

  async getMarket(marketId: string): Promise<MarketData | null> {
    try {
      const response = await axios.get(`${POLYMARKET_GRAPH_API}/markets/${marketId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching market:', error);
      return null;
    }
  }

  async placeOrder(
    tokenId: string,
    side: 'BUY' | 'SELL',
    price: number,
    size: number
  ): Promise<{ success: boolean; orderId?: string; error?: string; txHash?: string }> {
    if (!this.clobClient) {
      return { success: false, error: 'CLOB client not initialized. Please configure your private key.' };
    }

    try {
      const orderArgs = {
        tokenID: tokenId,
        price: price,
        size: size,
        side: side as Side,
        feeRateBps: 0,
      };

      const order = await this.clobClient.createOrder(orderArgs);
      const orderResult = await this.clobClient.postOrder(order as any);

      return {
        success: true,
        orderId: orderResult.orderID,
        txHash: orderResult.transactionsHashes?.[0],
      };
    } catch (error: any) {
      console.error('Error placing order:', error);
      return {
        success: false,
        error: error.message || 'Unknown error occurred',
      };
    }
  }

  async getOrderBook(tokenId: string): Promise<{ bids: any[]; asks: any[] }> {
    try {
      const response = await axios.get(`${POLYMARKET_API}/book`, {
        params: { token_id: tokenId },
      });
      return {
        bids: response.data?.bids || [],
        asks: response.data?.asks || [],
      };
    } catch (error) {
      console.error('Error fetching order book:', error);
      return { bids: [], asks: [] };
    }
  }

  async cancelOrder(orderId: string): Promise<{ success: boolean; error?: string }> {
    if (!this.clobClient) {
      return { success: false, error: 'CLOB client not initialized' };
    }

    try {
      await this.clobClient.cancelOrder(orderId as any);
      return { success: true };
    } catch (error: any) {
      console.error('Error canceling order:', error);
      return { success: false, error: error.message };
    }
  }

  getProvider(): ethers.JsonRpcProvider {
    return this.provider;
  }
}

export const polymarketService = new PolymarketService();
