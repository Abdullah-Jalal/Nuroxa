package com.nuroxa.watchstore.decorator;

/**
 * ============================================================================
 * DESIGN PATTERN: DECORATOR PATTERN - Concrete Component
 * ============================================================================
 * The default concrete implementation of the PriceCalculator which returns 
 * the unaltered base price (undecorated price).
 * ============================================================================
 */
public class BasePriceCalculator implements PriceCalculator {
    @Override
    public double calculatePrice(double basePrice) {
        return basePrice;
    }
}
