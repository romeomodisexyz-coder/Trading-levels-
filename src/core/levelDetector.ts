import logger from '../utils/logger';
import { PriceCandle, PriceLevel, RespectableArea, LevelType } from '../types';
import { LevelValidator } from './levelValidator';

export class LevelDetector {
  private validator = new LevelValidator();
  private minPriceDistance: number = 0.5; // Minimum % distance between levels
  private zoneTolerancePercent: number = 0.75; // Zone merge tolerance

  /**
   * Detect support and resistance levels from price data
   */
  detectLevels(candles: PriceCandle[]): { support: PriceLevel[]; resistance: PriceLevel[] } {
    if (candles.length < 3) {
      logger.warn('Insufficient candles for level detection');
      return { support: [], resistance: [] };
    }

    const supportLevels = this.detectSupportLevels(candles);
    const resistanceLevels = this.detectResistanceLevels(candles);

    // Merge similar levels
    const mergedSupport = this.validator.mergeSimilarLevels(supportLevels, this.zoneTolerancePercent);
    const mergedResistance = this.validator.mergeSimilarLevels(resistanceLevels, this.zoneTolerancePercent);

    // Filter invalid levels
    const validSupport = this.validator.filterValidLevels(mergedSupport);
    const validResistance = this.validator.filterValidLevels(mergedResistance);

    logger.info(`Detected ${validSupport.length} support and ${validResistance.length} resistance levels`);

    return { support: validSupport, resistance: validResistance };
  }

  /**
   * Detect local lows (support levels)
   */
  private detectSupportLevels(candles: PriceCandle[]): PriceLevel[] {
    const levels: PriceLevel[] = [];
    const now = new Date();

    for (let i = 1; i < candles.length - 1; i++) {
      const prev = candles[i - 1];
      const current = candles[i];
      const next = candles[i + 1];

      // Local low
      if (current.low < prev.low && current.low < next.low) {
        const level: PriceLevel = {
          price: current.low,
          type: 'support',
          strength: 50,
          touches: 1,
          lastTouched: current.timestamp,
          createdAt: now,
          isValid: false,
        };
        levels.push(level);
      }
    }

    return this.filterByMinDistance(levels);
  }

  /**
   * Detect local highs (resistance levels)
   */
  private detectResistanceLevels(candles: PriceCandle[]): PriceLevel[] {
    const levels: PriceLevel[] = [];
    const now = new Date();

    for (let i = 1; i < candles.length - 1; i++) {
      const prev = candles[i - 1];
      const current = candles[i];
      const next = candles[i + 1];

      // Local high
      if (current.high > prev.high && current.high > next.high) {
        const level: PriceLevel = {
          price: current.high,
          type: 'resistance',
          strength: 50,
          touches: 1,
          lastTouched: current.timestamp,
          createdAt: now,
          isValid: false,
        };
        levels.push(level);
      }
    }

    return this.filterByMinDistance(levels);
  }

  /**
   * Filter levels that are too close together
   */
  private filterByMinDistance(levels: PriceLevel[]): PriceLevel[] {
    if (levels.length <= 1) return levels;

    const sorted = [...levels].sort((a, b) => a.price - b.price);
    const filtered: PriceLevel[] = [sorted[0]];

    for (let i = 1; i < sorted.length; i++) {
      const lastFiltered = filtered[filtered.length - 1];
      const percentDistance = Math.abs(sorted[i].price - lastFiltered.price) / lastFiltered.price * 100;

      if (percentDistance >= this.minPriceDistance) {
        filtered.push(sorted[i]);
      }
    }

    return filtered;
  }

  /**
   * Count touches at a specific level
   */
  countTouches(candles: PriceCandle[], levelPrice: number, tolerance: number = 0.5): number {
    let touches = 0;
    const percentTolerance = levelPrice * (tolerance / 100);

    for (const candle of candles) {
      if (
        (candle.low >= levelPrice - percentTolerance && candle.low <= levelPrice + percentTolerance) ||
        (candle.high >= levelPrice - percentTolerance && candle.high <= levelPrice + percentTolerance)
      ) {
        touches++;
      }
    }

    return touches;
  }

  /**
   * Create respectable areas (level clusters)
   */
  createRespectableAreas(levels: PriceLevel[]): RespectableArea[] {
    if (levels.length === 0) return [];

    const areas: RespectableArea[] = [];
    const sorted = [...levels].sort((a, b) => a.price - b.price);
    let currentCluster: PriceLevel[] = [sorted[0]];

    for (let i = 1; i < sorted.length; i++) {
      const prevPrice = currentCluster[currentCluster.length - 1].price;
      const currentPrice = sorted[i].price;
      const percentDiff = Math.abs(currentPrice - prevPrice) / prevPrice * 100;

      if (percentDiff <= this.zoneTolerancePercent * 2) {
        currentCluster.push(sorted[i]);
      } else {
        if (currentCluster.length >= 1) {
          areas.push(this.createAreaFromCluster(currentCluster));
        }
        currentCluster = [sorted[i]];
      }
    }

    if (currentCluster.length >= 1) {
      areas.push(this.createAreaFromCluster(currentCluster));
    }

    return areas;
  }

  /**
   * Convert cluster of levels into a respectable area
   */
  private createAreaFromCluster(cluster: PriceLevel[]): RespectableArea {
    const prices = cluster.map(l => l.price).sort((a, b) => a - b);
    const bottomPrice = prices[0];
    const topPrice = prices[prices.length - 1];
    const centerPrice = (topPrice + bottomPrice) / 2;
    const zoneSize = topPrice - bottomPrice;

    const type = cluster[0].type;
    const totalTouches = cluster.reduce((sum, l) => sum + l.touches, 0);
    const avgStrength = Math.round(cluster.reduce((sum, l) => sum + l.strength, 0) / cluster.length);

    return {
      id: `area_${Date.now()}`,
      topPrice,
      bottomPrice,
      centerPrice,
      type,
      levels: cluster,
      strength: avgStrength,
      zoneSize,
      touchCount: totalTouches,
    };
  }

  /**
   * Find nearest level to a price
   */
  findNearestLevel(price: number, levels: PriceLevel[], tolerance: number = 1): PriceLevel | null {
    const percentTolerance = price * (tolerance / 100);
    const nearestLevels = levels.filter(
      l => Math.abs(l.price - price) <= percentTolerance
    );

    if (nearestLevels.length === 0) return null;

    return nearestLevels.reduce((nearest, current) =>
      Math.abs(current.price - price) < Math.abs(nearest.price - price) ? current : nearest
    );
  }
}
