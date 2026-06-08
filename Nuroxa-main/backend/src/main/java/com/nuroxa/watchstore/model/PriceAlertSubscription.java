package com.nuroxa.watchstore.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

/**
 * MongoDB Document representation for the "price_alert_subscriptions" collection.
 * Maps email alerts to specific watches.
 */
@Document(collection = "price_alert_subscriptions")
public class PriceAlertSubscription {

    @Id
    private String id;

    @NotBlank(message = "Watch ID is required")
    private String watchId;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    public PriceAlertSubscription() {
    }

    public PriceAlertSubscription(String watchId, String email) {
        this.watchId = watchId;
        this.email = email;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getWatchId() {
        return watchId;
    }

    public void setWatchId(String watchId) {
        this.watchId = watchId;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }
}
