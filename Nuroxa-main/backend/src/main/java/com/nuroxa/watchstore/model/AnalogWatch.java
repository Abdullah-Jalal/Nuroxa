package com.nuroxa.watchstore.model;

/**
 * Representing a concrete Analog watch category, extending the base Watch model.
 */
public class AnalogWatch extends Watch {

    public AnalogWatch() {
        super();
        this.setType(WatchType.ANALOG);
    }

    public AnalogWatch(String sku, String name, String brand, Double price, Integer stockQuantity, Specifications specifications, String imageUrl) {
        super(sku, name, brand, WatchType.ANALOG, price, stockQuantity, specifications, imageUrl);
    }
}
