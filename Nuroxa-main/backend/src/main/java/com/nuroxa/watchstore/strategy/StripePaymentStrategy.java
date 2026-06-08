package com.nuroxa.watchstore.strategy;

import java.util.logging.Logger;

/**
 * ============================================================================
 * DESIGN PATTERN: STRATEGY PATTERN - Concrete Strategy (Stripe Card Payment)
 * ============================================================================
 * Implements the PaymentStrategy interface to handle Credit/Debit Card payments
 * mock-simulating transaction authorizations via Stripe gateway API.
 * ============================================================================
 */
public class StripePaymentStrategy implements PaymentStrategy {

    private static final Logger LOGGER = Logger.getLogger(StripePaymentStrategy.class.getName());

    private final String cardNumber;
    private final String cvv;
    private final String expiryDate;

    public StripePaymentStrategy(String cardNumber, String cvv, String expiryDate) {
        this.cardNumber = cardNumber;
        this.cvv = cvv;
        this.expiryDate = expiryDate;
    }

    @Override
    public void processPayment(double amount) {
        // Mock Stripe payment authorization logs
        LOGGER.info("Processing Stripe payment of $" + amount + " for card " + maskCardNumber(cardNumber));
    }

    private String maskCardNumber(String number) {
        if (number == null || number.length() < 4) {
            return "****";
        }
        return "****-****-****-" + number.substring(number.length() - 4);
    }
}
