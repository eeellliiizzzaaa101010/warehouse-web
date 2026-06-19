package com.warehouse.repository;

import com.warehouse.entity.StockTransaction;
import com.warehouse.entity.TransactionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface StockTransactionRepository extends JpaRepository<StockTransaction, Long> {
    long countByProductId(Long productId);

    @Query("SELECT t FROM StockTransaction t JOIN FETCH t.product p WHERE t.transDate BETWEEN :from AND :to ORDER BY t.transDate DESC, t.id DESC")
    List<StockTransaction> findByDateRange(@Param("from") LocalDate from, @Param("to") LocalDate to);

    @Query("SELECT t FROM StockTransaction t JOIN FETCH t.product p WHERE t.transType = :type AND t.transDate BETWEEN :from AND :to ORDER BY t.transDate DESC, t.id DESC")
    List<StockTransaction> findByTypeAndDateRange(
            @Param("type") TransactionType type,
            @Param("from") LocalDate from,
            @Param("to") LocalDate to);

    @Query("SELECT t FROM StockTransaction t JOIN FETCH t.product p WHERE t.transType = :type ORDER BY t.transDate DESC, t.id DESC")
    List<StockTransaction> findRecentByType(@Param("type") TransactionType type, org.springframework.data.domain.Pageable pageable);
    List<StockTransaction> findByProductIdOrderByTransDateDesc(Long productId);
}
