import logger from '../utils/logger';
import { PriceLevel, LevelType } from '../types';

export class LevelValidator {
  private minTouches: number = 2;
  private maxLevelAge: number = 7 * 24 * 60 * 60 * 1000; // 7 days
  private validityThreshold: number = 30; // Minimum strength

  /**
   * Validate if a level is strong enough
   */
  isLevelValid(level: PriceLevel): boolean {
    // Check minimum touches
    if (level.touches < this.minTouches) {
      return false;
    }

    // Check strength
    if (level.strength < this.validityThreshold) {
      return false;
    }

    // Check freshness - level should have been touched recently
    const now = new Date();
    const age = now.getTime() - level.lastTouched.getTime();
    if (age > this.maxLevelAge) {
      return false;
    }

    return true;
  }

  /**
   * Calculate level strength (0-100)
   */
  calculateStrength(touches: number, recentTouches: number, zoneCompactness: number): number {
    // Weighted calculation
    const touchScore = Math.min(touches * 10, 50); // Max 50 points
    const recencyScore = Math.min(recentTouches * 15, 30); // Max 30 points
    const compactnessScore = zoneCompactness * 20; // Max 20 points

    const strength = Math.min(touchScore + recencyScore + compactnessScore, 100);
    return Math.round(strength);
  }

  /**
   * Check if two levels are similar (within tolerance)
   */
  areLevelsSimilar(level1: PriceLevel, level2: PriceLevel, tolerance: number = 0.5): boolean {
    const percentDifference = Math.abs(level1.price - level2.price) / Math.max(level1.price, level2.price) * 100;
    return percentDifference <= tolerance;
  }

  /**
   * Merge similar levels, keeping the stronger one
   */
  mergeSimilarLevels(levels: PriceLevel[], tolerance: number = 0.5): PriceLevel[] {
    if (levels.length <= 1) return levels;

    const merged: PriceLevel[] = [];
    const processed = new Set<number>();

    for (let i = 0; i < levels.length; i++) {
      if (processed.has(i)) continue;

      let combined = { ...levels[i] };

      for (let j = i + 1; j < levels.length; j++) {
        if (processed.has(j)) continue;

        if (this.areLevelsSimilar(levels[i], levels[j], tolerance)) {
          processed.add(j);
          // Merge: take average price, add touches, keep stronger strength
          combined.price = (combined.price + levels[j].price) / 2;
          combined.touches += levels[j].touches;
          combined.strength = Math.max(combined.strength, levels[j].strength);
          combined.lastTouched = new Date(Math.max(
            combined.lastTouched.getTime(),
            levels[j].lastTouched.getTime()
          ));
        }
      }

      processed.add(i);
      merged.push(combined);
    }

    return merged;
  }

  /**
   * Filter out invalid levels
   */
  filterValidLevels(levels: PriceLevel[]): PriceLevel[] {
    return levels.filter(level => {
      const isValid = this.isLevelValid(level);
      if (!isValid) {
        logger.debug(`Level at $${level.price.toFixed(2)} filtered out (strength: ${level.strength}, touches: ${level.touches})`);
      }
      return isValid;
    });
  }

  /**
   * Rank levels by strength
   */
  rankLevelsByStrength(levels: PriceLevel[]): PriceLevel[] {
    return [...levels].sort((a, b) => b.strength - a.strength);
  }
}
