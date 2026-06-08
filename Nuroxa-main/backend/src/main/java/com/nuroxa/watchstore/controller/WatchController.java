package com.nuroxa.watchstore.controller;

import com.nuroxa.watchstore.model.Watch;
import com.nuroxa.watchstore.model.WatchType;
import com.nuroxa.watchstore.service.WatchService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * REST Controller exposing API endpoints for Watch-related logic.
 * Includes Custom Builder triggers.
 */
@RestController
@RequestMapping("/api/watches")
@CrossOrigin(origins = "*")
public class WatchController {

    private final WatchService watchService;
    private final com.nuroxa.watchstore.repository.PriceAlertRepository priceAlertRepository;

    @Autowired
    public WatchController(WatchService watchService, com.nuroxa.watchstore.repository.PriceAlertRepository priceAlertRepository) {
        this.watchService = watchService;
        this.priceAlertRepository = priceAlertRepository;
    }

    /**
     * Get all watches. Returns both "watches" and "products" keys for frontend compatibility.
     */
    @GetMapping
    public ResponseEntity<?> getAllWatches() {
        try {
            List<Watch> watches = watchService.getAllWatches();
            List<Watch> standardWatches = watches.stream()
                    .filter(w -> w.getBrand() != null && !"Nuroxa Custom".equalsIgnoreCase(w.getBrand()) && (w.getSku() == null || !w.getSku().startsWith("CUST-")))
                    .toList();
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("watches", standardWatches);
            response.put("products", standardWatches);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "message", "Failed to load watches.", "error", e.getMessage()));
        }
    }

    /**
     * Get a watch by ID, SKU, or Slug dynamically.
     */
    @GetMapping("/{identifier}")
    public ResponseEntity<?> getWatchByIdentifier(@PathVariable String identifier) {
        try {
            Optional<Watch> watchOpt = watchService.getWatchById(identifier);
            if (watchOpt.isEmpty()) {
                watchOpt = watchService.getWatchBySku(identifier);
            }
            if (watchOpt.isEmpty()) {
                // Search by slug
                watchOpt = watchService.getAllWatches().stream()
                        .filter(w -> identifier.equalsIgnoreCase(w.getSlug()))
                        .findFirst();
            }

            if (watchOpt.isPresent()) {
                Watch watch = watchOpt.get();
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("watch", watch);
                response.put("product", watch);
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("success", false, "message", "Watch not found."));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "message", "Error retrieving watch."));
        }
    }

    /**
     * POST endpoint to build and save a customized watch using the Builder Pattern (GoF #6).
     */
    @PostMapping("/custom")
    public ResponseEntity<?> createCustomWatch(@RequestBody CustomWatchRequest request) {
        try {
            Watch customWatch = new Watch.WatchBuilder()
                    .sku("CUST-" + System.nanoTime() % 1000000)
                    .name(request.getName() != null ? request.getName() : "Bespoke Timepiece")
                    .brand("Nuroxa Custom")
                    .type(request.getType() != null ? request.getType() : WatchType.ANALOG)
                    .price(request.getPrice())
                    .stockQuantity(1) // Single bespoke piece
                    .strap(request.getStrap() != null ? request.getStrap() : "Stainless Steel")
                    .dial(request.getDial() != null ? request.getDial() : "Obsidian Black")
                    .crystal(request.getCrystal() != null ? request.getCrystal() : "Sapphire Glass")
                    .packagingType(request.getPackagingType() != null ? request.getPackagingType() : "STANDARD")
                    .imageUrl(request.getImageUrl() != null ? request.getImageUrl() : "https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=600&auto=format&fit=crop&q=80")
                    .build();

            Watch savedCustomWatch = watchService.saveWatch(customWatch);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Custom watch built and saved successfully!");
            response.put("watch", savedCustomWatch);
            response.put("product", savedCustomWatch);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "message", "Bespoke watch build failed.", "error", e.getMessage()));
        }
    }

    /**
     * POST endpoint to subscribe to price drop notifications for a watch.
     */
    @PostMapping("/{id}/notify-price-drop")
    public ResponseEntity<?> subscribeToPriceDrop(@PathVariable String id, @RequestBody Map<String, String> payload) {
        try {
            String email = payload.get("email");
            if (email == null || email.trim().isEmpty() || !email.contains("@")) {
                return ResponseEntity.badRequest().body(Map.of("success", false, "message", "A valid email is required."));
            }

            Optional<Watch> watchOpt = watchService.getWatchById(id);
            if (watchOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("success", false, "message", "Watch not found."));
            }

            if (priceAlertRepository.existsByWatchIdAndEmail(id, email)) {
                return ResponseEntity.ok(Map.of("success", true, "message", "You are already subscribed to price drop alerts for this watch."));
            }

            com.nuroxa.watchstore.model.PriceAlertSubscription subscription = new com.nuroxa.watchstore.model.PriceAlertSubscription(id, email);
            priceAlertRepository.save(subscription);

            return ResponseEntity.ok(Map.of("success", true, "message", "Successfully subscribed to price drop notifications!"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "message", "Failed to subscribe to alerts."));
        }
    }

    /**
     * PUT endpoint to simulate price drops and trigger Observer pattern notifications.
     */
    @PutMapping("/{id}/price")
    public ResponseEntity<?> updateWatchPrice(@PathVariable String id, @RequestBody Map<String, Double> payload) {
        try {
            Double newPrice = payload.get("price");
            if (newPrice == null || newPrice <= 0) {
                return ResponseEntity.badRequest().body(Map.of("success", false, "message", "A positive price is required."));
            }

            Optional<Watch> watchOpt = watchService.getWatchById(id);
            if (watchOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("success", false, "message", "Watch not found."));
            }

            Watch watch = watchOpt.get();
            double oldPrice = watch.getPrice();
            watch.setPrice(newPrice);
            watchService.saveWatch(watch);

            List<String> logs = new java.util.ArrayList<>();

            if (newPrice < oldPrice) {
                // Trigger Observer Pattern (GoF #5)
                com.nuroxa.watchstore.observer.PriceDropSubject subject = new com.nuroxa.watchstore.observer.PriceDropSubject();
                List<com.nuroxa.watchstore.model.PriceAlertSubscription> subscriptions = priceAlertRepository.findByWatchId(id);

                for (com.nuroxa.watchstore.model.PriceAlertSubscription sub : subscriptions) {
                    com.nuroxa.watchstore.observer.EmailObserver observer = new com.nuroxa.watchstore.observer.EmailObserver(sub.getEmail(), logs);
                    subject.registerObserver(observer);
                }

                subject.notifyObservers(watch.getName(), oldPrice, newPrice);
            }

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Price updated successfully.");
            response.put("oldPrice", oldPrice);
            response.put("newPrice", newPrice);
            response.put("notifications", logs);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "message", "Failed to update price."));
        }
    }

    // --- DTO for custom watch requests ---
    public static class CustomWatchRequest {
        private String name;
        private WatchType type;
        private Double price;
        private String strap;
        private String dial;
        private String crystal;
        private String packagingType;
        private String imageUrl;

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public WatchType getType() { return type; }
        public void setType(WatchType type) { this.type = type; }
        public Double getPrice() { return price; }
        public void setPrice(Double price) { this.price = price; }
        public String getStrap() { return strap; }
        public void setStrap(String strap) { this.strap = strap; }
        public String getDial() { return dial; }
        public void setDial(String dial) { this.dial = dial; }
        public String getCrystal() { return crystal; }
        public void setCrystal(String crystal) { this.crystal = crystal; }
        public String getPackagingType() { return packagingType; }
        public void setPackagingType(String packagingType) { this.packagingType = packagingType; }
        public String getImageUrl() { return imageUrl; }
        public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    }
}
