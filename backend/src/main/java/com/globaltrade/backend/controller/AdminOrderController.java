package com.globaltrade.backend.controller;

import com.globaltrade.backend.entity.Order;
import com.globaltrade.backend.service.OrderService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/orders")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://localhost:5178"
})
public class AdminOrderController {

    private final OrderService orderService;

    public AdminOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // Request body for updating order status
    public record StatusRequest(String status) {}

    // Get all orders
    @GetMapping
    public List<Order> getAllOrders() {
        return orderService.getAllOrders();
    }

    // Search orders
    @GetMapping("/search")
    public List<Order> searchOrders(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String destination,
            @RequestParam(required = false) String productName) {

        return orderService.searchOrders(
                status,
                destination,
                productName
        );
    }

    // Get order details by ID
    @GetMapping("/{id}")
    public Order getOrderById(@PathVariable Long id) {
        return orderService.getOrderById(id);
    }

    // Update order status
    @PutMapping("/{id}/status")
    public Order updateOrderStatus(
            @PathVariable Long id,
            @RequestBody StatusRequest request) {

        return orderService.updateOrderStatus(
                id,
                request.status()
        );
    }

    // Delete order safely
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteOrder(@PathVariable Long id) {

        orderService.deleteOrder(id);

        return ResponseEntity.noContent().build();
    }
}