package com.nuroxa.watchstore.service;

import com.nuroxa.watchstore.decorator.BasePriceCalculator;
import com.nuroxa.watchstore.decorator.PercentageDiscountDecorator;
import com.nuroxa.watchstore.decorator.PriceCalculator;
import com.nuroxa.watchstore.model.Order;
import com.nuroxa.watchstore.model.OrderStatus;
import com.nuroxa.watchstore.model.Watch;
import com.nuroxa.watchstore.repository.OrderRepository;
import com.nuroxa.watchstore.repository.WatchRepository;
import com.nuroxa.watchstore.strategy.CashOnDeliveryStrategy;
import com.nuroxa.watchstore.strategy.PaymentStrategy;
import com.nuroxa.watchstore.strategy.StripePaymentStrategy;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.Random;

/**
 * Service layer class for managing Order operations.
 * Demonstrates Strategy Pattern (Payments) and Decorator Pattern (Coupons).
 */
@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final WatchRepository watchRepository;

    @Autowired
    public OrderService(OrderRepository orderRepository, WatchRepository watchRepository) {
        this.orderRepository = orderRepository;
        this.watchRepository = watchRepository;
    }

    /**
     * Applies the Coupon Decorator Pattern to calculate the final discounted price.
     *
     * @param subtotal The original cart subtotal.
     * @param promoCode The coupon code to apply.
     * @return The final discounted price.
     */
    public double calculateDiscountedPrice(double subtotal, String promoCode) {
        PriceCalculator calculator = new BasePriceCalculator();

        if (promoCode != null) {
            String code = promoCode.trim().toUpperCase();
            if (code.equals("NUROXA10")) {
                // Decorate price calculator with 10% discount
                calculator = new PercentageDiscountDecorator(calculator, 10.0);
            } else if (code.equals("LEGACY20")) {
                // Decorate price calculator with 20% discount
                calculator = new PercentageDiscountDecorator(calculator, 20.0);
            }
        }

        return calculator.calculatePrice(subtotal);
    }

    /**
     * Places a new order, executing the selected Payment Strategy dynamically.
     *
     * @param order The order data transfer object.
     * @param cardNumber Card number (required if paying with Stripe/Card).
     * @param cvv Card verification value (required if paying with Stripe/Card).
     * @param expiryDate Card expiry date (required if paying with Stripe/Card).
     * @return The saved Order object in MongoDB.
     */
    public Order placeOrder(Order order, String cardNumber, String cvv, String expiryDate) {
        // Generate a mock order number
        String mockId = "NX-" + (100000 + new Random().nextInt(900000));
        order.setId(mockId);

        // Calculate and select Payment Strategy at runtime (Strategy Pattern)
        PaymentStrategy strategy;
        String method = order.getPaymentMethod().toUpperCase();

        if (method.contains("STRIPE") || method.contains("CARD") || method.contains("CREDIT")) {
            order.setPaymentMethod("Card");
            order.setStatus(OrderStatus.PAID);
            strategy = new StripePaymentStrategy(cardNumber, cvv, expiryDate);
        } else {
            order.setPaymentMethod("COD");
            order.setStatus(OrderStatus.PENDING);
            strategy = new CashOnDeliveryStrategy();
        }

        // Execute payment strategy
        strategy.processPayment(order.getTotalAmount());

        // Update watch stock quantity for each ordered item
        if (order.getItems() != null) {
            for (com.nuroxa.watchstore.model.OrderItem item : order.getItems()) {
                if (item.getWatchId() != null) {
                    Optional<Watch> watchOpt = watchRepository.findById(item.getWatchId());
                    if (watchOpt.isPresent()) {
                        Watch watch = watchOpt.get();
                        int currentStock = watch.getStockQuantity() != null ? watch.getStockQuantity() : 0;
                        int purchasedQty = item.getQuantity() != null ? item.getQuantity() : 0;
                        int newStock = Math.max(0, currentStock - purchasedQty);
                        watch.setStockQuantity(newStock);
                        watchRepository.save(watch);
                    }
                }
            }
        }

        // Save order document inside MongoDB
        return orderRepository.save(order);
    }

    public List<Order> getOrdersByUserId(String userId) {
        return orderRepository.findByUserId(userId);
    }

    public Optional<Order> getOrderById(String orderId) {
        return orderRepository.findById(orderId);
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    public Order updateOrderStatus(String orderId, OrderStatus status) {
        Optional<Order> orderOpt = orderRepository.findById(orderId);
        if (orderOpt.isPresent()) {
            Order order = orderOpt.get();
            order.setStatus(status);
            return orderRepository.save(order);
        } else {
            throw new IllegalArgumentException("Order not found with ID: " + orderId);
        }
    }
}
