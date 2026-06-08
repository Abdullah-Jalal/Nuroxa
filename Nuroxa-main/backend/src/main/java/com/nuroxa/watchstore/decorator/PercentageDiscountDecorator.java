package com.nuroxa.watchstore.decorator;

/**
 * ============================================================================
 * DESIGN PATTERN: DECORATOR PATTERN - Concrete Decorator
 * ============================================================================
 * Implements percentage-based discounts. Extends PriceCalculatorDecorator 
 * and decorates the price calculation logic dynamically.
 * ============================================================================
 */
public class PercentageDiscountDecorator extends PriceCalculatorDecorator {
    private final double discountPercentage;

    public PercentageDiscountDecorator(PriceCalculator decoratedCalculator, double discountPercentage) {
        super(decoratedCalculator);
        if (discountPercentage < 0 || discountPercentage > 100) {
            throw new IllegalArgumentException("Discount percentage must be between 0 and 100.");
        }
        this.discountPercentage = discountPercentage;
    }

    @Override
    public double calculatePrice(double basePrice) {
        // Calculate the price using the decorated object chain first
        double originalCalculatedPrice = super.calculatePrice(basePrice);
        // Apply the discount modifier
        double discountFactor = 1.0 - (this.discountPercentage / 100.0);
        double finalPrice = originalCalculatedPrice * discountFactor;
        
        // Round to 2 decimal places
        return Math.round(finalPrice * 100.0) / 100.0;
    }
}
