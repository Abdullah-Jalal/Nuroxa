package com.nuroxa.watchstore.model;

/**
 * ============================================================================
 * DESIGN PATTERN: NULL OBJECT PATTERN - Null Object
 * ============================================================================
 * Represents a standard, basic cardboard packaging box. Completely eliminates 
 * NullPointerException risks when handling watches without premium box upgrades.
 * Uses a single thread-safe instance (Singleton) to conserve memory.
 * ============================================================================
 */
public class NullBox implements Box {

    private static final NullBox INSTANCE = new NullBox();

    // Private constructor to prevent multiple instantiations
    private NullBox() {
    }

    public static NullBox getInstance() {
        return INSTANCE;
    }

    @Override
    public String getPackagingDetails() {
        return "Standard Cardboard Box";
    }

    @Override
    public double getBoxCost() {
        return 0.0; // Standard packaging has no additional cost
    }
}
