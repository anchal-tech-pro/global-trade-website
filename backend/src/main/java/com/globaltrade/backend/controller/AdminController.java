
package com.globaltrade.backend.controller;

import com.globaltrade.backend.entity.Order;
import com.globaltrade.backend.entity.User;
import com.globaltrade.backend.repository.UserRepository;
import com.globaltrade.backend.repository.ProductRepository;
import com.globaltrade.backend.repository.OrderRepository;

import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "http://localhost:5178"
})
public class AdminController {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;

    public AdminController(
            UserRepository userRepository,
            ProductRepository productRepository,
            OrderRepository orderRepository) {

        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
    }

    // Safe customer response: password is never returned.
    public record CustomerResponse(
            Long id,
            String name,
            String email,
            String role
    ) {}

    @GetMapping("/dashboard")
    public Map<String, Object> getDashboard() {

        Map<String, Object> dashboard = new HashMap<>();

        long totalUsers = userRepository.count();
        long totalCustomers = userRepository.findAll()
                .stream()
                .filter(user -> "CUSTOMER".equalsIgnoreCase(user.getRole()))
                .count();

        long totalProducts = productRepository.count();
        long totalOrders = orderRepository.count();

        BigDecimal totalRevenue = orderRepository.findAll()
                .stream()
                .map(Order::getTotalPrice)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        dashboard.put("totalUsers", totalUsers);
        dashboard.put("totalCustomers", totalCustomers);
        dashboard.put("totalProducts", totalProducts);
        dashboard.put("totalOrders", totalOrders);
        dashboard.put("totalRevenue", totalRevenue);

        return dashboard;
    }

    // Get customers without password information.
    @GetMapping("/customers")
    public List<CustomerResponse> getCustomers() {

        return userRepository.findAll()
                .stream()
                .filter(user ->
                        "CUSTOMER".equalsIgnoreCase(user.getRole()))
                .map(user -> new CustomerResponse(
                        user.getId(),
                        user.getName(),
                        user.getEmail(),
                        user.getRole()
                ))
                .toList();
    }

    // Monthly sales report for the latest six months.
    @GetMapping("/reports/monthly")
    public List<Map<String, Object>> getMonthlyReport() {

        List<Order> orders = orderRepository.findAll();
        List<Map<String, Object>> report = new ArrayList<>();

        YearMonth currentMonth = YearMonth.now();

        for (int i = 5; i >= 0; i--) {

            YearMonth month = currentMonth.minusMonths(i);

            BigDecimal revenue = BigDecimal.ZERO;
            long orderCount = 0;

            for (Order order : orders) {

                LocalDateTime createdAt = order.getCreatedAt();

                if (createdAt != null &&
                        YearMonth.from(createdAt).equals(month)) {

                    orderCount++;

                    if (order.getTotalPrice() != null) {
                        revenue = revenue.add(order.getTotalPrice());
                    }
                }
            }

            Map<String, Object> item = new LinkedHashMap<>();
            item.put("month", month.toString());
            item.put("orders", orderCount);
            item.put("revenue", revenue);

            report.add(item);
        }

        return report;
    }
}
