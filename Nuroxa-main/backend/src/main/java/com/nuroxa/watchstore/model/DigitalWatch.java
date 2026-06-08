package com.nuroxa.watchstore.model;

/**
 * Representing a concrete Digital watch category, extending the base Watch model.
 */
public class DigitalWatch extends Watch {

    public DigitalWatch() {
        super();
        this.setType(WatchType.DIGITAL);
    }

    public DigitalWatch(String sku, String name, String brand, Double price, Integer stockQuantity, Specifications specifications, String imageUrl) {
        super(sku, name, brand, WatchType.DIGITAL, price, stockQuantity, specifications, imageUrl);
    }
}
