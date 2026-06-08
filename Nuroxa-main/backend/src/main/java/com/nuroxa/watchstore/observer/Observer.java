package com.nuroxa.watchstore.observer;

/**
 * ============================================================================
 * DESIGN PATTERN: OBSERVER PATTERN (Behavioral GoF Pattern) - Observer
 * ============================================================================
 * Defines a one-to-many dependency between objects so that when one object 
 * changes state, all its dependents are notified automatically.
 * ============================================================================
 */
public interface Observer {
    void update(String watchName, double oldPrice, double newPrice);
}
