package com.nuroxa.watchstore.decorator;

/**
 * ============================================================================
 * DESIGN PATTERN: DECORATOR PATTERN (Structural GoF Pattern) - Core Component
 * ============================================================================
 * Defines the contract for price calculators, allowing coupons and dynamic
 * discounts to decorate price calculations at runtime.
 * ============================================================================
 */
public interface PriceCalculator {
    double calculatePrice(double basePrice);
}
