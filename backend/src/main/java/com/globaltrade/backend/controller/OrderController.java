package com.globaltrade.backend.controller;

import com.globaltrade.backend.entity.Order;
import com.globaltrade.backend.service.OrderService;

import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://localhost:5178"
})
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // CUSTOMER: Create own order
    @PostMapping
    public Order createOrder(
            @RequestBody Order order,
            Principal principal) {

        return orderService.createOrder(
                order,
                principal.getName()
        );
    }

    // CUSTOMER: Get own orders only
    @GetMapping
    public List<Order> getMyOrders(Principal principal) {

        return orderService.getCustomerOrders(
                principal.getName()
        );
    }

    // CUSTOMER: Get own order only
    @GetMapping("/{id}")
    public Order getMyOrder(
            @PathVariable Long id,
            Principal principal) {

        return orderService.getCustomerOrderById(
                id,
                principal.getName()
        );
    }
}