package com.nuroxa.watchstore.model;

/**
 * Representing a concrete Smartwatch category, extending the base Watch model.
 */
public class SmartWatch extends Watch {

    public SmartWatch() {
        super();
        this.setType(WatchType.SMART);
    }

    public SmartWatch(String sku, String name, String brand, Double price, Integer stockQuantity, Specifications specifications, String imageUrl) {
        super(sku, name, brand, WatchType.SMART, price, stockQuantity, specifications, imageUrl);
    }
}
