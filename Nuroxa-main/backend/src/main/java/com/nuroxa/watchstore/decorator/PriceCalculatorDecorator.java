package com.nuroxa.watchstore.decorator;

/**
 * ============================================================================
 * DESIGN PATTERN: DECORATOR PATTERN - Base Decorator
 * ============================================================================
 * Abstract decorator class that implements the PriceCalculator interface and
 * delegates the calculation to the wrapped PriceCalculator instance.
 * ============================================================================
 */
public abstract class PriceCalculatorDecorator implements PriceCalculator {
    protected final PriceCalculator decoratedCalculator;

    public PriceCalculatorDecorator(PriceCalculator decoratedCalculator) {
        this.decoratedCalculator = decoratedCalculator;
    }

    @Override
    public double calculatePrice(double basePrice) {
        return this.decoratedCalculator.calculatePrice(basePrice);
    }
}
