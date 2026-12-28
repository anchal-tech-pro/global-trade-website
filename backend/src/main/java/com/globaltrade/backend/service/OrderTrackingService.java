package com.globaltrade.backend.service;

import com.globaltrade.backend.entity.Order;
import com.globaltrade.backend.entity.OrderTracking;
import com.globaltrade.backend.repository.OrderRepository;
import com.globaltrade.backend.repository.OrderTrackingRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class OrderTrackingService {

    private final OrderRepository orderRepository;
    private final OrderTrackingRepository trackingRepository;
    private final OrderService orderService;

    private static final Set<String> ALLOWED_STATUSES = Set.of(
            "PENDING",
            "CONFIRMED",
            "SHIPPED",
            "IN_TRANSIT",
            "DELIVERED"
    );

    public OrderTrackingService(
            OrderRepository orderRepository,
            OrderTrackingRepository trackingRepository,
            OrderService orderService) {

        this.orderRepository = orderRepository;
        this.trackingRepository = trackingRepository;
        this.orderService = orderService;
    }

    // ADMIN: All tracking history for an order
    @Transactional(readOnly = true)
    public List<OrderTracking> getTrackingHistory(Long orderId) {

        if (!orderRepository.existsById(orderId)) {
            throw new RuntimeException("Order not found!");
        }

        return trackingRepository
                .findByOrderIdOrderByUpdatedAtAsc(orderId);
    }

    // CUSTOMER: Verify ownership before showing tracking
    @Transactional(readOnly = true)
    public List<OrderTracking> getCustomerTrackingHistory(
            Long orderId,
            String customerEmail) {

        orderService.getCustomerOrderById(
                orderId,
                customerEmail
        );

        return trackingRepository
                .findByOrderIdOrderByUpdatedAtAsc(orderId);
    }

    // ADMIN: Update shipment tracking
    @Transactional
    public OrderTracking updateTracking(
            Long orderId,
            String status,
            String location,
            LocalDate estimatedDelivery) {

        if (status == null || status.isBlank()) {
            throw new RuntimeException("Order status is required!");
        }

        String normalizedStatus =
                status.trim().toUpperCase(Locale.ROOT);

        if (!ALLOWED_STATUSES.contains(normalizedStatus)) {
            throw new RuntimeException("Invalid order status!");
        }

        if (location == null || location.isBlank()) {
            throw new RuntimeException("Location is required!");
        }

        if (estimatedDelivery != null &&
                estimatedDelivery.isBefore(LocalDate.now())) {
            throw new RuntimeException(
                    "Estimated delivery cannot be in the past!");
        }

        // Use central status validation
        Order order = orderService.updateOrderStatus(
                orderId,
                normalizedStatus
        );

        OrderTracking tracking = new OrderTracking();

        tracking.setOrder(order);
        tracking.setStatus(normalizedStatus);
        tracking.setLocation(location.trim());
        tracking.setEstimatedDelivery(estimatedDelivery);

        return trackingRepository.save(tracking);
    }
}