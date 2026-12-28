package com.globaltrade.backend.controller;

import com.globaltrade.backend.entity.OrderTracking;
import com.globaltrade.backend.service.OrderTrackingService;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/tracking")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://localhost:5178"
})
public class OrderTrackingController {

    private final OrderTrackingService trackingService;

    public OrderTrackingController(
            OrderTrackingService trackingService) {
        this.trackingService = trackingService;
    }

    public record TrackingRequest(
            String status,
            String location,
            LocalDate estimatedDelivery
    ) {}

    public record TrackingResponse(
            Long id,
            Long orderId,
            String status,
            String location,
            LocalDate estimatedDelivery,
            LocalDateTime updatedAt
    ) {}

    // CUSTOMER: Own tracking
    // ADMIN: Any order tracking
    @GetMapping("/{orderId}")
    public List<TrackingResponse> getTracking(
            @PathVariable Long orderId,
            Authentication authentication) {

        boolean isAdmin = authentication.getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN"));

        List<OrderTracking> history;

        if (isAdmin) {
            history = trackingService.getTrackingHistory(orderId);
        } else {
            history = trackingService.getCustomerTrackingHistory(
                    orderId,
                    authentication.getName()
            );
        }

        return history.stream()
                .map(this::toResponse)
                .toList();
    }

    // ADMIN ONLY: Update tracking
    @PostMapping("/{orderId}")
    public TrackingResponse updateTracking(
            @PathVariable Long orderId,
            @RequestBody TrackingRequest request) {

        if (request == null) {
            throw new RuntimeException("Tracking data is required!");
        }

        OrderTracking tracking = trackingService.updateTracking(
                orderId,
                request.status(),
                request.location(),
                request.estimatedDelivery()
        );

        return toResponse(tracking);
    }

    private TrackingResponse toResponse(OrderTracking tracking) {

        return new TrackingResponse(
                tracking.getId(),
                tracking.getOrder().getId(),
                tracking.getStatus(),
                tracking.getLocation(),
                tracking.getEstimatedDelivery(),
                tracking.getUpdatedAt()
        );
    }
}