package com.nuroxa.watchstore.model;

/**
 * ============================================================================
 * DESIGN PATTERN: NULL OBJECT PATTERN - Real Object
 * ============================================================================
 * Represents a premium packaging wood box included with luxury watch selections.
 * ============================================================================
 */
public class StandardBox implements Box {

    private final String woodType;
    private final double cost;

    public StandardBox(String woodType) {
        this.woodType = woodType != null ? woodType : "Mahogany";
        this.cost = 25.0; // Flat-rate premium packaging cost
    }

    @Override
    public String getPackagingDetails() {
        return "Premium Handcrafted " + woodType + " Wood Box";
    }

    @Override
    public double getBoxCost() {
        return cost;
    }
}
