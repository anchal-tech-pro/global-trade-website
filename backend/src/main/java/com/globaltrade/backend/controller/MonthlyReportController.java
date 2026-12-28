
package com.globaltrade.backend.controller;

import com.globaltrade.backend.entity.Order;
import com.globaltrade.backend.repository.OrderRepository;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

@RestController
@RequestMapping("/api/admin/reports")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "http://localhost:5178"
})
public class MonthlyReportController {

    private final OrderRepository orderRepository;

    public MonthlyReportController(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    @GetMapping("/monthly-summary")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> getMonthlySummary(
        @RequestParam(required = false) Integer year
    ) {

        int selectedYear = year != null
            ? year
            : LocalDate.now().getYear();

        List<Order> orders = orderRepository.findAll();

        Map<YearMonth, Map<String, Object>> monthlyData =
            new TreeMap<>();

        // Initialize all 12 months
        for (int month = 1; month <= 12; month++) {

            YearMonth yearMonth =
                YearMonth.of(selectedYear, month);

            Map<String, Object> data = new LinkedHashMap<>();

            data.put("month", yearMonth.toString());
            data.put("totalOrders", 0);
            data.put("totalRevenue", BigDecimal.ZERO);
            data.put("totalQuantity", 0);

            monthlyData.put(yearMonth, data);
        }

        // Calculate monthly order statistics
        for (Order order : orders) {

            if (order.getCreatedAt() == null) {
                continue;
            }

            YearMonth orderMonth =
                YearMonth.from(order.getCreatedAt());

            if (orderMonth.getYear() != selectedYear) {
                continue;
            }

            Map<String, Object> data =
                monthlyData.get(orderMonth);

            if (data == null) {
                continue;
            }

            String status = order.getStatus();

            if ("CANCELLED".equalsIgnoreCase(status)) {
                continue;
            }

            int totalOrders =
                (Integer) data.get("totalOrders");

            data.put("totalOrders", totalOrders + 1);

            BigDecimal currentRevenue =
                (BigDecimal) data.get("totalRevenue");

            BigDecimal orderRevenue =
                order.getTotalPrice() != null
                    ? order.getTotalPrice()
                    : BigDecimal.ZERO;

            data.put(
                "totalRevenue",
                currentRevenue.add(orderRevenue)
            );

            int totalQuantity =
                (Integer) data.get("totalQuantity");

            int orderQuantity =
                order.getQuantity() != null
                    ? order.getQuantity()
                    : 0;

            data.put(
                "totalQuantity",
                totalQuantity + orderQuantity
            );
        }

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("year", selectedYear);
        response.put("monthlyReports", monthlyData.values());

        return response;
    }
}
