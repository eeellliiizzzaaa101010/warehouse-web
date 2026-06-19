package com.warehouse.repository;

import com.warehouse.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {

    // ========== جستجو ==========
    @Query("SELECT p FROM Product p WHERE " +
            "LOWER(p.code) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
            "LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%'))")
    List<Product> search(@Param("search") String search);

    // ========== بررسی وجود کد ==========
    boolean existsByCode(String code);

    // ========== تعداد محصولات کم‌موجود ==========
    @Query("SELECT COUNT(p) FROM Product p WHERE p.quantity < p.minStockThreshold")
    long countLowStock();

    // ========== لیست محصولات کم‌موجود ==========
    @Query("SELECT p FROM Product p WHERE p.quantity < p.minStockThreshold")
    List<Product> findLowStock();

    // ========== پیدا کردن بزرگترین کد به صورت عدد ==========

    @Query(value = "SELECT code FROM products ORDER BY CAST(code AS INTEGER) DESC LIMIT 1", nativeQuery = true)
    String findLastCode();
    @Query(value = "SELECT CAST(MAX(code) AS INTEGER) FROM products", nativeQuery = true)
    Integer findMaxCodeAsNumber();
    @Query("SELECT DISTINCT p.unit FROM Product p WHERE p.unit IS NOT NULL AND p.unit != ''")
    List<String> findDistinctUnits();

    @Query("SELECT DISTINCT p.shelfLocation FROM Product p WHERE p.shelfLocation IS NOT NULL AND p.shelfLocation != ''")
    List<String> findDistinctLocations();

}
