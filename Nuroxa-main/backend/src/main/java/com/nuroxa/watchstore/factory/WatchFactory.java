package com.nuroxa.watchstore.factory;

import com.nuroxa.watchstore.model.*;

/**
 * ============================================================================
 * DESIGN PATTERN: FACTORY PATTERN (Creational GoF Pattern)
 * ============================================================================
 * Centralizes and encapsulates the instantiation logic of Watch entities.
 * Resolves subclasses (SmartWatch, DigitalWatch, AnalogWatch) based on 
 * type strings dynamically.
 * ============================================================================
 */
public class WatchFactory {

    /**
     * Factory creation method.
     *
     * @param typeString The category type: "SMART", "DIGITAL", "ANALOG".
     * @return An instance of the corresponding Watch subclass.
     */
    public static Watch createWatch(String typeString) {
        if (typeString == null) {
            return new AnalogWatch();
        }

        switch (typeString.trim().toUpperCase()) {
            case "SMART":
                return new SmartWatch();
            case "DIGITAL":
                return new DigitalWatch();
            case "ANALOG":
            default:
                return new AnalogWatch();
        }
    }
}
