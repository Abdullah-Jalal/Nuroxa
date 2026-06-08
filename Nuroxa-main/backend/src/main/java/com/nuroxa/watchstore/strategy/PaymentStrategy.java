package com.nuroxa.watchstore.strategy;

/**
 * ============================================================================
 * DESIGN PATTERN: STRATEGY PATTERN (Behavioral GoF Pattern) - Strategy Interface
 * ============================================================================
 * Defines the contract for payment processing algorithms. Allows swapping
 * payment execution logic (e.g. Stripe, COD) seamlessly at runtime.
 * ============================================================================
 */
public interface PaymentStrategy {
    void processPayment(double amount);
}
