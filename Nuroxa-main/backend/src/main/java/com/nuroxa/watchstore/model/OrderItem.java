package com.nuroxa.watchstore.model;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/**
 * Embedded subdocument representing a watch item inside an Order.
 * Captures and locks the purchase price at checkout time to prevent retro-active changes.
 */
public class OrderItem {

    @NotBlank(message = "Watch ID is required")
    private String watchId;

    @NotBlank(message = "Watch SKU is required")
    private String sku;

    @NotBlank(message = "Watch Name is required")
    private String name;

    @NotNull(message = "Purchase price is required")
    @DecimalMin(value = "0.0", inclusive = false, message = "Purchase price must be greater than zero")
    private Double purchasePrice;

    @NotNull(message = "Quantity is required")
    @Min(value = 1, message = "Quantity must be at least 1")
    private Integer quantity;

    // Constructors
    public OrderItem() {
    }

    public OrderItem(String watchId, String sku, String name, Double purchasePrice, Integer quantity) {
        this.watchId = watchId;
        this.sku = sku;
        this.name = name;
        this.purchasePrice = purchasePrice;
        this.quantity = quantity;
    }

    // Getters and Setters
    public String getWatchId() {
        return watchId;
    }

    public void setWatchId(String watchId) {
        this.watchId = watchId;
    }

    public String getSku() {
        return sku;
    }

    public void setSku(String sku) {
        this.sku = sku;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Double getPurchasePrice() {
        return purchasePrice;
    }

    public void setPurchasePrice(Double purchasePrice) {
        this.purchasePrice = purchasePrice;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }
}
