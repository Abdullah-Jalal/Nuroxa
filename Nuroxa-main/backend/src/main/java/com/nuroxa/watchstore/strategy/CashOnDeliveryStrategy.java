package com.nuroxa.watchstore.strategy;

import java.util.logging.Logger;

/**
 * ============================================================================
 * DESIGN PATTERN: STRATEGY PATTERN - Concrete Strategy (Cash On Delivery)
 * ============================================================================
 * Implements the PaymentStrategy interface to handle Cash on Delivery orders,
 * configuring order status as PENDING and logging delivery driver receipt instructions.
 * ============================================================================
 */
public class CashOnDeliveryStrategy implements PaymentStrategy {

    private static final Logger LOGGER = Logger.getLogger(CashOnDeliveryStrategy.class.getName());

    @Override
    public void processPayment(double amount) {
        LOGGER.info("Cash on Delivery chosen. Driver will collect $" + amount + " in cash upon package delivery.");
    }
}
