package com.globaltrade.backend.repository;

import com.globaltrade.backend.entity.Order;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OrderRepository
        extends JpaRepository<Order, Long> {

    // Orders belonging to one customer
    List<Order> findByUser_Id(Long userId);

    // One particular order belonging to one customer
    Optional<Order> findByIdAndUser_Id(
            Long orderId,
            Long userId
    );
}