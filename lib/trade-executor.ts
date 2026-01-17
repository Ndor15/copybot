import { ethers } from 'ethers';
import { TradeEvent, PolymarketOrder, CopySettings } from './types';
import { POLYMARKET_CTF_EXCHANGE, USDC_ADDRESS } from './constants';

// ABI minimal pour exécuter des trades
const CTF_EXCHANGE_ABI = [
  'function fillOrder(tuple(uint256 salt, address maker, address signer, address taker, uint256 tokenId, uint256 makerAmount, uint256 takerAmount, uint256 expiration, uint256 nonce, uint256 feeRateBps, uint8 side, uint8 signatureType, bytes signature) order, uint256 fillAmount)',
  'function matchOrders(tuple(uint256 salt, address maker, address signer, address taker, uint256 tokenId, uint256 makerAmount, uint256 takerAmount, uint256 expiration, uint256 nonce, uint256 feeRateBps, uint8 side, uint8 signatureType, bytes signature) takerOrder, tuple(uint256 salt, address maker, address signer, address taker, uint256 tokenId, uint256 makerAmount, uint256 takerAmount, uint256 expiration, uint256 nonce, uint256 feeRateBps, uint8 side, uint8 signatureType, bytes signature)[] makerOrders, uint256 takerFillAmount, uint256[] makerFillAmounts, bytes32 makerSignatureData)',
];

const ERC20_ABI = [
  'function approve(address spender, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function balanceOf(address account) view returns (uint256)',
];

export class TradeExecutor {
  private signer: ethers.Signer | null = null;
  private ctfExchangeContract: ethers.Contract | null = null;
  private usdcContract: ethers.Contract | null = null;

  setSigner(signer: ethers.Signer) {
    this.signer = signer;
    this.ctfExchangeContract = new ethers.Contract(
      POLYMARKET_CTF_EXCHANGE,
      CTF_EXCHANGE_ABI,
      signer
    );
    this.usdcContract = new ethers.Contract(
      USDC_ADDRESS,
      ERC20_ABI,
      signer
    );
  }

  async checkAndApproveUSDC(amount: string): Promise<boolean> {
    if (!this.signer || !this.usdcContract) {
      throw new Error('Signer not initialized');
    }

    const address = await this.signer.getAddress();
    const amountWei = ethers.parseUnits(amount, 6);

    // Vérifier le solde
    const balance = await this.usdcContract.balanceOf(address);
    if (balance < amountWei) {
      throw new Error(`Insufficient USDC balance. Need ${amount} USDC, have ${ethers.formatUnits(balance, 6)} USDC`);
    }

    // Vérifier l'allowance
    const allowance = await this.usdcContract.allowance(address, POLYMARKET_CTF_EXCHANGE);

    if (allowance < amountWei) {
      console.log(`📝 Approving ${amount} USDC...`);
      const tx = await this.usdcContract.approve(POLYMARKET_CTF_EXCHANGE, ethers.MaxUint256);
      await tx.wait();
      console.log('✅ USDC approved');
      return true;
    }

    return false;
  }

  calculateCopyAmount(originalAmount: string, settings: CopySettings): string {
    const amount = parseFloat(originalAmount);
    let copyAmount = (amount * settings.copyPercentage) / 100;

    // Appliquer min/max
    const minAmount = parseFloat(settings.minAmount);
    const maxAmount = parseFloat(settings.maxAmount);

    if (copyAmount < minAmount) {
      copyAmount = minAmount;
    }
    if (copyAmount > maxAmount) {
      copyAmount = maxAmount;
    }

    return copyAmount.toFixed(6);
  }

  async copyTrade(
    tradeEvent: TradeEvent,
    settings: CopySettings
  ): Promise<{ success: boolean; txHash?: string; error?: string }> {
    if (!this.signer) {
      return { success: false, error: 'Wallet not connected' };
    }

    if (!settings.enabled) {
      return { success: false, error: 'Copy trading is disabled' };
    }

    try {
      // Calculer le montant à copier
      const copyAmount = this.calculateCopyAmount(tradeEvent.amount, settings);

      console.log(`🔄 Copying trade: ${tradeEvent.side} ${copyAmount} USDC on ${tradeEvent.market}`);

      // Attendre le délai configuré
      if (settings.delayMs > 0) {
        console.log(`⏳ Waiting ${settings.delayMs}ms before executing...`);
        await new Promise(resolve => setTimeout(resolve, settings.delayMs));
      }

      // Approuver USDC si nécessaire
      await this.checkAndApproveUSDC(copyAmount);

      // NOTE: Pour exécuter réellement un trade sur Polymarket, il faut:
      // 1. Récupérer les ordres disponibles via l'API Polymarket
      // 2. Signer et soumettre l'ordre
      // Ceci nécessite l'intégration complète avec l'API Polymarket

      // Pour cette démo, on simule l'exécution
      console.log('⚠️  SIMULATION MODE: Trade would be executed here');
      console.log({
        market: tradeEvent.market,
        outcome: tradeEvent.outcome,
        side: tradeEvent.side,
        amount: copyAmount,
      });

      // Retourner un succès simulé
      return {
        success: true,
        txHash: `0x${Math.random().toString(16).slice(2)}...simulated`,
      };

    } catch (error: any) {
      console.error('❌ Error copying trade:', error);
      return {
        success: false,
        error: error.message || 'Unknown error',
      };
    }
  }

  async executeTrade(order: PolymarketOrder): Promise<string> {
    if (!this.signer || !this.ctfExchangeContract) {
      throw new Error('Signer not initialized');
    }

    // Approuver USDC
    await this.checkAndApproveUSDC(order.amount);

    // NOTE: L'exécution réelle nécessite:
    // - Récupération des ordres du carnet d'ordres via l'API Polymarket
    // - Signature de l'ordre
    // - Soumission à la blockchain

    throw new Error('Real order execution requires Polymarket API integration');
  }
}

// Instance singleton
let executorInstance: TradeExecutor | null = null;

export function getExecutorInstance(): TradeExecutor {
  if (!executorInstance) {
    executorInstance = new TradeExecutor();
  }
  return executorInstance;
}
