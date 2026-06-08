package com.nuroxa.watchstore.controller;

import com.nuroxa.watchstore.model.Order;
import com.nuroxa.watchstore.model.OrderStatus;
import com.nuroxa.watchstore.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/**
 * REST Controller for managing orders, payment strategies, and coupon decorators.
 */
@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    private final OrderService orderService;

    @Autowired
    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    /**
     * Endpoint to place an order, selecting and triggering Strategy Pattern.
     */
    @PostMapping
    public ResponseEntity<?> placeOrder(@Valid @RequestBody OrderPlacementRequest request) {
        try {
            Order order = new Order();
            order.setUserId(request.getUserId());
            order.setItems(request.getItems());
            order.setTotalAmount(request.getTotalAmount());
            order.setPaymentMethod(request.getPaymentMethod());
            order.setShippingAddress(request.getShippingAddress());

            // Place order (runs payment strategy under-the-hood)
            Order savedOrder = orderService.placeOrder(
                order, 
                request.getCardNumber(), 
                request.getCvv(), 
                request.getExpiryDate()
            );

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Order placed successfully!");
            response.put("orderId", savedOrder.getId());
            response.put("status", savedOrder.getStatus());
            
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "message", "Order placement failed.", "error", e.getMessage()));
        }
    }

    /**
     * Endpoint to apply Coupon Decorator Pattern.
     */
    @PostMapping("/apply-coupon")
    public ResponseEntity<?> applyCoupon(@RequestBody Map<String, Object> payload) {
        try {
            Object subtotalObj = payload.get("subtotal");
            String promoCode = (String) payload.get("promoCode");

            if (subtotalObj == null) {
                return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Subtotal is required"));
            }

            double subtotal = Double.parseDouble(subtotalObj.toString());
            double finalPrice = orderService.calculateDiscountedPrice(subtotal, promoCode);
            double discountAmount = Math.round((subtotal - finalPrice) * 100.0) / 100.0;

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("subtotal", subtotal);
            response.put("discount", discountAmount);
            response.put("discountedTotal", finalPrice);
            response.put("promoCode", promoCode);

            if (discountAmount > 0) {
                response.put("message", "Promo code applied successfully!");
            } else {
                response.put("message", "Invalid or expired promo code.");
            }

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "message", "Coupon application failed."));
        }
    }

    /**
     * Endpoint for tracking orders.
     */
    @GetMapping("/track/{orderId}")
    public ResponseEntity<?> trackOrder(@PathVariable String orderId) {
        Optional<Order> optionalOrder = orderService.getOrderById(orderId);
        if (optionalOrder.isPresent()) {
            Order order = optionalOrder.get();
            return ResponseEntity.ok(Map.of("success", true, "order", order));
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("success", false, "message", "Order not found. Check your tracking number."));
        }
    }

    /**
     * Endpoint to get all orders.
     */
    @GetMapping
    public ResponseEntity<?> getAllOrders() {
        try {
            java.util.List<Order> orders = orderService.getAllOrders();
            return ResponseEntity.ok(Map.of("success", true, "orders", orders));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "message", "Failed to load orders."));
        }
    }

    /**
     * Endpoint to update order status.
     */
    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateOrderStatus(@PathVariable String id, @RequestBody Map<String, String> payload) {
        try {
            String statusStr = payload.get("status");
            if (statusStr == null) {
                return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Status is required"));
            }
            OrderStatus newStatus = OrderStatus.valueOf(statusStr.toUpperCase());
            Order updatedOrder = orderService.updateOrderStatus(id, newStatus);
            return ResponseEntity.ok(Map.of("success", true, "order", updatedOrder));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Invalid status value: " + payload.get("status")));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "message", "Failed to update status."));
        }
    }

    // --- Order placement DTO including mock card details for Strategy Pattern ---
    public static class OrderPlacementRequest {
        private String userId;
        private java.util.List<com.nuroxa.watchstore.model.OrderItem> items;
        private Double totalAmount;
        private String paymentMethod;
        private com.nuroxa.watchstore.model.Address shippingAddress;

        // Card info required if strategy is Stripe/Card
        private String cardNumber;
        private String cvv;
        private String expiryDate;

        public String getUserId() { return userId; }
        public void setUserId(String userId) { this.userId = userId; }
        public java.util.List<com.nuroxa.watchstore.model.OrderItem> getItems() { return items; }
        public void setItems(java.util.List<com.nuroxa.watchstore.model.OrderItem> items) { this.items = items; }
        public Double getTotalAmount() { return totalAmount; }
        public void setTotalAmount(Double totalAmount) { this.totalAmount = totalAmount; }
        public String getPaymentMethod() { return paymentMethod; }
        public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
        public com.nuroxa.watchstore.model.Address getShippingAddress() { return shippingAddress; }
        public void setShippingAddress(com.nuroxa.watchstore.model.Address shippingAddress) { this.shippingAddress = shippingAddress; }
        
        public String getCardNumber() { return cardNumber; }
        public void setCardNumber(String cardNumber) { this.cardNumber = cardNumber; }
        public String getCvv() { return cvv; }
        public void setCvv(String cvv) { this.cvv = cvv; }
        public String getExpiryDate() { return expiryDate; }
        public void setExpiryDate(String expiryDate) { this.expiryDate = expiryDate; }
    }
}
