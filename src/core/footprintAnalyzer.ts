import logger from '../utils/logger';
import { PriceCandle, PriceLevel, Footprint, PatternType } from '../types';

export class FootprintAnalyzer {
  private bounceThreshold: number = 2; // Candles to confirm bounce
  private breakoutThreshold: number = 1;
  private rejectionThreshold: number = 2;

  /**
   * Analyze footprint patterns at price levels
   */
  analyzeFootprints(candles: PriceCandle[], levels: PriceLevel[]): Footprint[] {
    const footprints: Footprint[] = [];

    for (const level of levels) {
      const pattern = this.detectPatternAtLevel(candles, level);
      if (pattern) {
        const footprint: Footprint = {
          id: `fp_${Date.now()}_${Math.random()}`,
          level,
          pattern: pattern.type,
          frequency: pattern.frequency,
          confidence: this.calculateConfidence(pattern, level),
          description: pattern.description,
          detectedAt: new Date(),
        };
        footprints.push(footprint);
      }
    }

    return footprints.sort((a, b) => b.confidence - a.confidence);
  }

  /**
   * Detect pattern type at a specific level
   */
  private detectPatternAtLevel(
    candles: PriceCandle[],
    level: PriceLevel
  ): { type: PatternType; frequency: number; description: string } | null {
    const tolerance = level.price * 0.005; // 0.5% tolerance
    const touchIndices = this.findLevelTouches(candles, level.price, tolerance);

    if (touchIndices.length === 0) return null;

    let bounceCount = 0;
    let breakoutCount = 0;
    let rejectionCount = 0;
    let holdingCount = 0;

    for (const idx of touchIndices) {
      if (idx >= candles.length - 1) continue;

      const current = candles[idx];
      const next = candles[idx + 1];

      // Bounce pattern: price touches level and reverses
      if (level.type === 'support' && current.low <= level.price && next.close > current.close) {
        bounceCount++;
      } else if (level.type === 'resistance' && current.high >= level.price && next.close < current.close) {
        bounceCount++;
      }

      // Breakout pattern: price breaks through level
      if (level.type === 'support' && current.low < level.price && next.close < current.close) {
        breakoutCount++;
      } else if (level.type === 'resistance' && current.high > level.price && next.close > current.close) {
        breakoutCount++;
      }

      // Rejection pattern: price tests but rejects level
      if (level.type === 'resistance' && current.high > level.price && current.close < level.price) {
        rejectionCount++;
      } else if (level.type === 'support' && current.low < level.price && current.close > level.price) {
        rejectionCount++;
      }

      // Holding pattern: price respects level
      if ((level.type === 'support' && next.close > level.price) || 
          (level.type === 'resistance' && next.close < level.price)) {
        holdingCount++;
      }
    }

    // Determine dominant pattern
    const patterns = [
      { count: bounceCount, type: 'bounce' as PatternType },
      { count: breakoutCount, type: 'breakout' as PatternType },
      { count: rejectionCount, type: 'rejection' as PatternType },
      { count: holdingCount, type: 'holding' as PatternType },
    ];

    patterns.sort((a, b) => b.count - a.count);

    if (patterns[0].count === 0) return null;

    const dominantPattern = patterns[0];
    return {
      type: dominantPattern.type,
      frequency: dominantPattern.count,
      description: this.getPatternDescription(dominantPattern.type, level.type, dominantPattern.count),
    };
  }

  /**
   * Find all candles that touch a price level
   */
  private findLevelTouches(
    candles: PriceCandle[],
    levelPrice: number,
    tolerance: number
  ): number[] {
    const touches: number[] = [];

    for (let i = 0; i < candles.length; i++) {
      if (candles[i].low <= levelPrice + tolerance && candles[i].high >= levelPrice - tolerance) {
        touches.push(i);
      }
    }

    return touches;
  }

  /**
   * Calculate footprint confidence score
   */
  private calculateConfidence(pattern: any, level: PriceLevel): number {
    // Base score on frequency
    let score = Math.min(pattern.frequency * 15, 50);

    // Add bonus for level strength
    score += (level.strength / 100) * 30;

    // Add bonus for pattern type effectiveness
    const patternBonus = {
      bounce: 10,
      breakout: 15,
      rejection: 12,
      holding: 8,
    };
    score += patternBonus[pattern.type as PatternType] || 0;

    return Math.min(Math.round(score), 100);
  }

  /**
   * Get readable description of pattern
   */
  private getPatternDescription(
    pattern: PatternType,
    levelType: LevelType,
    frequency: number
  ): string {
    const descriptions: { [key in PatternType]: { [key in LevelType]: string } } = {
      bounce: {
        support: `Price bounces from support ${frequency} times`,
        resistance: `Price bounces from resistance ${frequency} times`,
      },
      breakout: {
        support: `Price breaks below support ${frequency} times`,
        resistance: `Price breaks above resistance ${frequency} times`,
      },
      rejection: {
        support: `Support rejects downside ${frequency} times`,
        resistance: `Resistance rejects upside ${frequency} times`,
      },
      holding: {
        support: `Support holds price ${frequency} times`,
        resistance: `Resistance holds price ${frequency} times`,
      },
    };

    return descriptions[pattern][levelType];
  }
}

type LevelType = 'support' | 'resistance';
