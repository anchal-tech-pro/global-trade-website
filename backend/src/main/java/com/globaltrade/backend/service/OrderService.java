package com.globaltrade.backend.service;

import com.globaltrade.backend.entity.Order;
import com.globaltrade.backend.entity.Product;
import com.globaltrade.backend.entity.User;

import com.globaltrade.backend.repository.OrderRepository;
import com.globaltrade.backend.repository.OrderTrackingRepository;
import com.globaltrade.backend.repository.ProductRepository;
import com.globaltrade.backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final OrderTrackingRepository trackingRepository;
    private final UserRepository userRepository;

    public OrderService(
            OrderRepository orderRepository,
            ProductRepository productRepository,
            OrderTrackingRepository trackingRepository,
            UserRepository userRepository) {

        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.trackingRepository = trackingRepository;
        this.userRepository = userRepository;
    }

    // CUSTOMER: Create order using authenticated email
    @Transactional
    public Order createOrder(Order order, String customerEmail) {

        if (order.getProduct() == null ||
                order.getProduct().getId() == null) {
            throw new RuntimeException("Product ID is required!");
        }

        if (order.getQuantity() == null ||
                order.getQuantity() <= 0) {
            throw new RuntimeException(
                    "Quantity must be greater than zero!");
        }

        if (order.getDestination() == null ||
                order.getDestination().isBlank()) {
            throw new RuntimeException("Destination is required!");
        }

        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() ->
                        new RuntimeException("Customer not found!"));

        Product product = productRepository
                .findById(order.getProduct().getId())
                .orElseThrow(() ->
                        new RuntimeException("Product not found!"));

        if (product.getQuantity() < order.getQuantity()) {
            throw new RuntimeException(
                    "Insufficient product stock!");
        }

        BigDecimal totalPrice = product.getPrice()
                .multiply(BigDecimal.valueOf(order.getQuantity()));

        order.setProduct(product);

        // Never trust customer ID from frontend
        order.setUser(customer);

        order.setTotalPrice(totalPrice);
        order.setStatus("PENDING");

        product.setQuantity(
                product.getQuantity() - order.getQuantity()
        );

        productRepository.save(product);

        return orderRepository.save(order);
    }

    // CUSTOMER: Get only own orders
    @Transactional(readOnly = true)
    public List<Order> getCustomerOrders(String email) {

        User customer = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Customer not found!"));

        return orderRepository.findByUser_Id(customer.getId());
    }

    // CUSTOMER: Get own order only
    @Transactional(readOnly = true)
    public Order getCustomerOrderById(
            Long orderId,
            String email) {

        User customer = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Customer not found!"));

        return orderRepository
                .findByIdAndUser_Id(orderId, customer.getId())
                .orElseThrow(() ->
                        new RuntimeException("Order not found!"));
    }

    // ADMIN: Get all orders
    @Transactional(readOnly = true)
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    // ADMIN: Get order by ID
    @Transactional(readOnly = true)
    public Order getOrderById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Order not found!"));
    }

    // ADMIN: Update order status
    @Transactional
    public Order updateOrderStatus(Long id, String newStatus) {

        if (newStatus == null || newStatus.isBlank()) {
            throw new RuntimeException("Order status is required!");
        }

        Order order = getOrderById(id);

        String currentStatus = order.getStatus() == null
                ? "PENDING"
                : order.getStatus().trim().toUpperCase(Locale.ROOT);

        String status = newStatus.trim().toUpperCase(Locale.ROOT);

        if (!List.of(
                "PENDING",
                "CONFIRMED",
                "SHIPPED",
                "IN_TRANSIT",
                "DELIVERED",
                "CANCELLED"
        ).contains(status)) {
            throw new RuntimeException("Invalid order status!");
        }

        if (currentStatus.equals(status)) {
            return order;
        }

        boolean validTransition =
                (currentStatus.equals("PENDING")
                        && List.of(
                                "CONFIRMED",
                                "SHIPPED",
                                "CANCELLED"
                        ).contains(status))
                ||
                (currentStatus.equals("CONFIRMED")
                        && List.of(
                                "SHIPPED",
                                "CANCELLED"
                        ).contains(status))
                ||
                (currentStatus.equals("SHIPPED")
                        && status.equals("IN_TRANSIT"))
                ||
                (currentStatus.equals("IN_TRANSIT")
                        && status.equals("DELIVERED"));

        if (!validTransition) {
            throw new RuntimeException(
                    "Invalid status transition: "
                    + currentStatus + " to " + status
            );
        }

        if (status.equals("CANCELLED")) {

            Product product = order.getProduct();

            product.setQuantity(
                    product.getQuantity() + order.getQuantity()
            );

            productRepository.save(product);
        }

        order.setStatus(status);

        return orderRepository.save(order);
    }

    // ADMIN: Search orders
    public List<Order> searchOrders(
            String status,
            String destination) {

        return searchOrders(status, destination, null);
    }

    @Transactional(readOnly = true)
    public List<Order> searchOrders(
            String status,
            String destination,
            String productName) {

        return orderRepository.findAll()
                .stream()

                .filter(order ->
                        status == null || status.isBlank()
                        || (order.getStatus() != null
                        && order.getStatus().equalsIgnoreCase(
                                status.trim()))
                )

                .filter(order ->
                        destination == null || destination.isBlank()
                        || (order.getDestination() != null
                        && order.getDestination()
                                .toLowerCase(Locale.ROOT)
                                .contains(destination.trim()
                                        .toLowerCase(Locale.ROOT)))
                )

                .filter(order ->
                        productName == null || productName.isBlank()
                        || (order.getProduct() != null
                        && order.getProduct().getName() != null
                        && order.getProduct().getName()
                                .toLowerCase(Locale.ROOT)
                                .contains(productName.trim()
                                        .toLowerCase(Locale.ROOT)))
                )

                .toList();
    }

    // ADMIN: Delete order safely
    @Transactional
    public void deleteOrder(Long id) {

        Order order = getOrderById(id);

        if (trackingRepository.existsTrackingForOrder(id)) {
            throw new RuntimeException(
                    "This order has tracking history and cannot be deleted!");
        }

        String status = order.getStatus() == null
                ? "PENDING"
                : order.getStatus().trim().toUpperCase(Locale.ROOT);

        if (!List.of(
                "PENDING",
                "CONFIRMED",
                "CANCELLED"
        ).contains(status)) {
            throw new RuntimeException(
                    "Only pending, confirmed or cancelled orders can be deleted!");
        }

        if (status.equals("PENDING") ||
                status.equals("CONFIRMED")) {

            Product product = order.getProduct();

            product.setQuantity(
                    product.getQuantity() + order.getQuantity()
            );

            productRepository.save(product);
        }

        orderRepository.delete(order);
    }
}