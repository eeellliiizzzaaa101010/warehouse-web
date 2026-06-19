package com.warehouse.repository;

import com.warehouse.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CategoryRepository extends JpaRepository<Category, Long> {

    // پیدا کردن ریشه‌ها (دسته‌های بدون والد)
    @Query("SELECT c FROM Category c WHERE c.parentId IS NULL")
    List<Category> findRootCategories();

    // پیدا کردن زیردسته‌ها
    List<Category> findByParentId(Long parentId);

    // پیدا کردن با نام (برای اکسل و جستجو)
    Optional<Category> findByName(String name);

    // جستجو با نام (برای انتخاب در فرم)
    @Query("SELECT c FROM Category c WHERE LOWER(c.name) LIKE LOWER(CONCAT('%', :name, '%'))")
    List<Category> searchByName(@Param("name") String name);
}