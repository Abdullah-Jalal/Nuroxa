package com.nuroxa.watchstore.model;

/**
 * ============================================================================
 * DESIGN PATTERN: NULL OBJECT PATTERN (Behavioral GoF Pattern) - Interface
 * ============================================================================
 * Defines the behavior of watch packaging accessories, preventing NPEs
 * when calling packaging details on watch objects that have no premium packaging.
 * ============================================================================
 */
public interface Box {
    String getPackagingDetails();
    double getBoxCost();
}
