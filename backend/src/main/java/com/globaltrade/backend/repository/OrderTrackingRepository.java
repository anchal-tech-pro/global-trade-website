package com.globaltrade.backend.repository;

import com.globaltrade.backend.entity.OrderTracking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface OrderTrackingRepository
        extends JpaRepository<OrderTracking, Long> {

    List<OrderTracking> findByOrderIdOrderByUpdatedAtAsc(Long orderId);

    OrderTracking findTopByOrderIdOrderByUpdatedAtDesc(Long orderId);

    @Query("SELECT CASE WHEN COUNT(t) > 0 THEN true ELSE false END " +
           "FROM OrderTracking t WHERE t.order.id = :orderId")
    boolean existsTrackingForOrder(@Param("orderId") Long orderId);
}