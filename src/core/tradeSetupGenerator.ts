import logger from '../utils/logger';
import { PriceLevel, RespectableArea, Footprint, TradeSetup, TradeType, SetupType } from '../types';

export class TradeSetupGenerator {
  private minConfidence: number = 50;
  private riskRewardMinimum: number = 1.5; // At least 1:1.5 ratio
  private setupSequence: number = 0;

  /**
   * Generate trade setups from levels and footprints
   */
  generateSetups(
    symbol: string,
    levels: PriceLevel[],
    footprints: Footprint[],
    areas: RespectableArea[]
  ): TradeSetup[] {
    const setups: TradeSetup[] = [];

    // Generate bounce setups
    const bounceSetups = this.generateBounceSetups(symbol, levels, footprints, areas);
    setups.push(...bounceSetups);

    // Generate breakout setups
    const breakoutSetups = this.generateBreakoutSetups(symbol, levels, footprints, areas);
    setups.push(...breakoutSetups);

    // Generate breakdown setups
    const breakdownSetups = this.generateBreakdownSetups(symbol, levels, footprints, areas);
    setups.push(...breakdownSetups);

    // Sort by quality score (confidence + risk/reward)
    return setups.sort((a, b) => b.confidenceScore - a.confidenceScore);
  }

  /**
   * Generate support bounce setups (LONG)
   */
  private generateBounceSetups(
    symbol: string,
    levels: PriceLevel[],
    footprints: Footprint[],
    areas: RespectableArea[]
  ): TradeSetup[] {
    const setups: TradeSetup[] = [];
    const supportLevels = levels.filter(l => l.type === 'support' && l.strength >= 40);

    for (const support of supportLevels) {
      // Find footprints at this level
      const relatedFootprints = footprints.filter(
        fp => this.isPriceSimilar(fp.level.price, support.price)
      );

      if (relatedFootprints.length === 0) continue;

      // Find respectable area
      const area = areas.find(a => a.bottomPrice <= support.price && a.topPrice >= support.price);

      const entryPrice = support.price;
      const stopLoss = support.price * 0.97; // 3% below support
      const previousHigh = this.findPreviousResistance(support.price);
      const takeProfit1 = previousHigh || support.price * 1.05;
      const takeProfit2 = support.price * 1.08;

      const riskAmount = entryPrice - stopLoss;
      const rewardAmount = takeProfit1 - entryPrice;
      const riskRewardRatio = rewardAmount / riskAmount;

      if (riskRewardRatio < this.riskRewardMinimum) continue;

      const confidence = relatedFootprints.reduce((sum, fp) => sum + fp.confidence, 0) / relatedFootprints.length;

      if (confidence < this.minConfidence) continue;

      const setup: TradeSetup = {
        id: `setup_${++this.setupSequence}`,
        symbol,
        type: 'long',
        setupType: 'support_bounce',
        entryPrice,
        stopLoss,
        takeProfit1,
        takeProfit2,
        riskRewardRatio: Math.round(riskRewardRatio * 100) / 100,
        confidenceScore: Math.round(confidence),
        footprints: relatedFootprints,
        relatedLevels: [support],
        respectableArea: area || null,
        reasoning: `Support bounce pattern detected. ${relatedFootprints.length} footprints showing price respects this level.`,
        createdAt: new Date(),
        status: 'pending',
      };

      setups.push(setup);
    }

    return setups;
  }

  /**
   * Generate resistance breakout setups (LONG)
   */
  private generateBreakoutSetups(
    symbol: string,
    levels: PriceLevel[],
    footprints: Footprint[],
    areas: RespectableArea[]
  ): TradeSetup[] {
    const setups: TradeSetup[] = [];
    const resistanceLevels = levels.filter(l => l.type === 'resistance' && l.strength >= 40);

    for (const resistance of resistanceLevels) {
      const relatedFootprints = footprints.filter(
        fp => this.isPriceSimilar(fp.level.price, resistance.price) && fp.pattern === 'rejection'
      );

      if (relatedFootprints.length === 0) continue;

      const area = areas.find(a => a.topPrice >= resistance.price && a.bottomPrice <= resistance.price);

      const entryPrice = resistance.price * 1.002; // Slightly above resistance
      const stopLoss = resistance.price * 0.98; // 2% below resistance
      const takeProfit1 = resistance.price * 1.04;
      const takeProfit2 = resistance.price * 1.08;

      const riskAmount = entryPrice - stopLoss;
      const rewardAmount = takeProfit1 - entryPrice;
      const riskRewardRatio = rewardAmount / riskAmount;

      if (riskRewardRatio < this.riskRewardMinimum) continue;

      const confidence = relatedFootprints.reduce((sum, fp) => sum + fp.confidence, 0) / relatedFootprints.length;

      if (confidence < this.minConfidence) continue;

      const setup: TradeSetup = {
        id: `setup_${++this.setupSequence}`,
        symbol,
        type: 'long',
        setupType: 'resistance_breakout',
        entryPrice,
        stopLoss,
        takeProfit1,
        takeProfit2,
        riskRewardRatio: Math.round(riskRewardRatio * 100) / 100,
        confidenceScore: Math.round(confidence),
        footprints: relatedFootprints,
        relatedLevels: [resistance],
        respectableArea: area || null,
        reasoning: `Resistance rejection pattern. Ready for breakout. ${relatedFootprints.length} rejection footprints detected.`,
        createdAt: new Date(),
        status: 'pending',
      };

      setups.push(setup);
    }

    return setups;
  }

  /**
   * Generate support breakdown setups (SHORT)
   */
  private generateBreakdownSetups(
    symbol: string,
    levels: PriceLevel[],
    footprints: Footprint[],
    areas: RespectableArea[]
  ): TradeSetup[] {
    const setups: TradeSetup[] = [];
    const supportLevels = levels.filter(l => l.type === 'support' && l.strength >= 40);

    for (const support of supportLevels) {
      const relatedFootprints = footprints.filter(
        fp => this.isPriceSimilar(fp.level.price, support.price) && fp.pattern === 'breakout'
      );

      if (relatedFootprints.length === 0) continue;

      const area = areas.find(a => a.bottomPrice <= support.price && a.topPrice >= support.price);

      const entryPrice = support.price * 0.998; // Slightly below support
      const stopLoss = support.price * 1.02; // 2% above support
      const takeProfit1 = support.price * 0.96;
      const takeProfit2 = support.price * 0.92;

      const riskAmount = stopLoss - entryPrice;
      const rewardAmount = entryPrice - takeProfit1;
      const riskRewardRatio = rewardAmount / riskAmount;

      if (riskRewardRatio < this.riskRewardMinimum) continue;

      const confidence = relatedFootprints.reduce((sum, fp) => sum + fp.confidence, 0) / relatedFootprints.length;

      if (confidence < this.minConfidence) continue;

      const setup: TradeSetup = {
        id: `setup_${++this.setupSequence}`,
        symbol,
        type: 'short',
        setupType: 'support_breakdown',
        entryPrice,
        stopLoss,
        takeProfit1,
        takeProfit2,
        riskRewardRatio: Math.round(riskRewardRatio * 100) / 100,
        confidenceScore: Math.round(confidence),
        footprints: relatedFootprints,
        relatedLevels: [support],
        respectableArea: area || null,
        reasoning: `Support breakdown pattern. ${relatedFootprints.length} breakout footprints showing momentum to downside.`,
        createdAt: new Date(),
        status: 'pending',
      };

      setups.push(setup);
    }

    return setups;
  }

  /**
   * Helper: Check if prices are similar
   */
  private isPriceSimilar(price1: number, price2: number, tolerance: number = 1): boolean {
    const diff = Math.abs(price1 - price2) / Math.max(price1, price2) * 100;
    return diff <= tolerance;
  }

  /**
   * Helper: Find previous resistance level (simplified)
   */
  private findPreviousResistance(currentPrice: number): number | null {
    // This would typically look at historical data
    // For now, return null to use calculated TP
    return null;
  }
}
