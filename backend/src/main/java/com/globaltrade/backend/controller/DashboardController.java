
package com.globaltrade.backend.controller;

import com.globaltrade.backend.entity.Order;
import com.globaltrade.backend.entity.User;
import com.globaltrade.backend.repository.OrderRepository;
import com.globaltrade.backend.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.*;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://localhost:5178"
})
public class DashboardController {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    public DashboardController(
            OrderRepository orderRepository,
            UserRepository userRepository) {
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
    }

    // ADMIN DASHBOARD
    @GetMapping
    public Map<String, Object> getAdminDashboard(
            Authentication authentication) {

        List<Order> orders = orderRepository.findAll();

        long totalOrders = orders.size();

        long pendingOrders = countStatus(orders, "PENDING");
        long shippedOrders = countStatus(orders, "SHIPPED");
        long deliveredOrders = countStatus(orders, "DELIVERED");

        BigDecimal totalRevenue = orders.stream()
                .filter(o -> !"CANCELLED".equalsIgnoreCase(o.getStatus()))
                .map(Order::getTotalPrice)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long totalQuantity = orders.stream()
                .filter(o -> !"CANCELLED".equalsIgnoreCase(o.getStatus()))
                .mapToLong(o -> o.getQuantity() == null ? 0 : o.getQuantity())
                .sum();

        Map<YearMonth, BigDecimal> monthlyData = new TreeMap<>();

        for (Order order : orders) {
            if (order.getCreatedAt() != null
                    && order.getTotalPrice() != null
                    && !"CANCELLED".equalsIgnoreCase(order.getStatus())) {

                YearMonth month = YearMonth.from(order.getCreatedAt());

                monthlyData.merge(
                        month,
                        order.getTotalPrice(),
                        BigDecimal::add
                );
            }
        }

        List<Map<String, Object>> monthlySales = new ArrayList<>();

        DateTimeFormatter formatter =
                DateTimeFormatter.ofPattern("MMM yyyy");

        monthlyData.forEach((month, revenue) -> {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("month", month.format(formatter));
            item.put("revenue", revenue);
            monthlySales.add(item);
        });

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("message", "Admin Dashboard");
        response.put("email", authentication.getName());
        response.put("totalOrders", totalOrders);
        response.put("pendingOrders", pendingOrders);
        response.put("shippedOrders", shippedOrders);
        response.put("deliveredOrders", deliveredOrders);
        response.put("totalRevenue", totalRevenue);
        response.put("totalQuantity", totalQuantity);
        response.put("monthlySales", monthlySales);

        return response;
    }

    // CUSTOMER DASHBOARD
    @GetMapping("/customer")
    public Map<String, Object> getCustomerDashboard(
            Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Customer account not found."
                ));

        List<Order> orders = orderRepository.findByUser_Id(user.getId());

        long totalOrders = orders.size();

        BigDecimal totalOrderValue = orders.stream()
                .filter(o -> !"CANCELLED".equalsIgnoreCase(o.getStatus()))
                .map(Order::getTotalPrice)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long totalQuantity = orders.stream()
                .filter(o -> !"CANCELLED".equalsIgnoreCase(o.getStatus()))
                .mapToLong(o -> o.getQuantity() == null ? 0 : o.getQuantity())
                .sum();

        List<Map<String, Object>> recentOrders = orders.stream()
                .sorted((a, b) -> {
                    if (a.getCreatedAt() == null) return 1;
                    if (b.getCreatedAt() == null) return -1;
                    return b.getCreatedAt().compareTo(a.getCreatedAt());
                })
                .limit(5)
                .map(order -> {
                    Map<String, Object> item = new LinkedHashMap<>();

                    item.put("id", order.getId());
                    item.put(
                            "productName",
                            order.getProduct() != null
                                    ? order.getProduct().getName()
                                    : "Product unavailable"
                    );
                    item.put("quantity", order.getQuantity());
                    item.put("totalPrice", order.getTotalPrice());
                    item.put("destination", order.getDestination());
                    item.put("status", order.getStatus());
                    item.put("createdAt", order.getCreatedAt());

                    return item;
                })
                .toList();

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("message", "Welcome to your Customer Dashboard");
        response.put("name", user.getName());
        response.put("email", user.getEmail());

        response.put("totalOrders", totalOrders);
        response.put("pendingOrders", countStatus(orders, "PENDING"));
        response.put("confirmedOrders", countStatus(orders, "CONFIRMED"));
        response.put("shippedOrders", countStatus(orders, "SHIPPED"));
        response.put("inTransitOrders", countStatus(orders, "IN_TRANSIT"));
        response.put("deliveredOrders", countStatus(orders, "DELIVERED"));
        response.put("cancelledOrders", countStatus(orders, "CANCELLED"));

        response.put("totalOrderValue", totalOrderValue);
        response.put("totalQuantity", totalQuantity);
        response.put("recentOrders", recentOrders);

        return response;
    }

    private long countStatus(List<Order> orders, String status) {
        return orders.stream()
                .filter(order -> status.equalsIgnoreCase(order.getStatus()))
                .count();
    }
}
