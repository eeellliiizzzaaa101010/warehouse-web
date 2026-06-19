package com.warehouse.service;

import com.warehouse.dto.*;
import com.warehouse.entity.Category;
import com.warehouse.entity.Product;
import com.warehouse.repository.CategoryRepository;
import com.warehouse.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ProductService(ProductRepository productRepository, CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    // ========== تبدیل Product به ProductResponse ==========
    private ProductResponse toResponse(Product product) {
        ProductResponse response = new ProductResponse();
        response.setId(product.getId());
        response.setCode(product.getCode());
        response.setName(product.getName());

        if (product.getCategory() != null) {
            response.setCategoryId(product.getCategory().getId());
            response.setCategoryName(product.getCategory().getName());
            response.setCategory(product.getCategory().getName());
        }

        response.setQuantity(product.getQuantity());
        response.setBuyPrice(product.getBuyPrice());
        response.setSellPrice(product.getSellPrice());
        response.setShelfLocation(product.getShelfLocation());
        response.setUnit(product.getUnit());
        response.setActive(product.isActive());
        response.setMinStockThreshold(product.getMinStockThreshold());
        response.setExpiryDate(product.getExpiryDate());
        response.setCreatedAt(product.getCreatedAt());
        response.setUpdatedAt(product.getUpdatedAt());

        return response;
    }

    public List<ProductResponse> list(String search) {
        List<Product> products;
        if (search != null && !search.isEmpty()) {
            products = productRepository.search(search);
        } else {
            products = productRepository.findAll();
        }
        return products.stream().map(this::toResponse).collect(Collectors.toList());
    }

    // ========== اصلاح شده ==========
    public InventoryStatusResponse inventoryStatus() {
        long totalProducts = productRepository.count();
        long lowStockCount = productRepository.countLowStock();

        // دریافت نام کالاهای کم‌موجود
        List<Product> lowStockProducts = productRepository.findLowStock();
        List<String> lowStockNames = lowStockProducts.stream()
                .map(Product::getName)
                .collect(Collectors.toList());

        BigDecimal threshold = BigDecimal.valueOf(10); // مقدار پیش‌فرض

        String message = lowStockCount > 0
                ? lowStockCount + " کالا کم‌موجود است"
                : "همه کالاها موجود هستند";

        return new InventoryStatusResponse(
                threshold,
                (int) lowStockCount,
                lowStockNames,
                message
        );
    }

    public List<ProductResponse> lowStockReport() {
        return productRepository.findLowStock().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public ProductResponse get(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("محصول یافت نشد"));
        return toResponse(product);
    }

    @Transactional
    public ProductResponse create(ProductRequest request) {
        Product product = new Product();
        product.setCode(request.getCode());
        product.setName(request.getName());

        if (request.getCategoryId() != null) {
            Category category = categoryRepository.findById(request.getCategoryId()).orElse(null);
            product.setCategory(category);
        }

        product.setQuantity(request.getQuantity() != null ? request.getQuantity() : BigDecimal.ZERO);
        product.setBuyPrice(request.getBuyPrice() != null ? request.getBuyPrice() : BigDecimal.ZERO);
        product.setSellPrice(request.getSellPrice() != null ? request.getSellPrice() : BigDecimal.ZERO);
        product.setShelfLocation(request.getShelfLocation());
        product.setUnit(request.getUnit());
        product.setActive(request.isActive());
        product.setMinStockThreshold(request.getMinStockThreshold());
        product.setExpiryDate(request.getExpiryDate());

        Product saved = productRepository.save(product);
        return toResponse(saved);
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("محصول یافت نشد"));

        product.setName(request.getName());

        if (request.getCategoryId() != null) {
            Category category = categoryRepository.findById(request.getCategoryId()).orElse(null);
            product.setCategory(category);
        } else {
            product.setCategory(null);
        }

        product.setBuyPrice(request.getBuyPrice());
        product.setSellPrice(request.getSellPrice());
        product.setShelfLocation(request.getShelfLocation());
        product.setUnit(request.getUnit());
        product.setActive(request.isActive());
        product.setMinStockThreshold(request.getMinStockThreshold());
        product.setExpiryDate(request.getExpiryDate());

        Product updated = productRepository.save(product);
        return toResponse(updated);
    }

    @Transactional
    public void delete(Long id) {
        productRepository.deleteById(id);
    }

    public long count() {
        return productRepository.count();
    }
    // ========== لیست واحدها و مکان‌ها ==========
    public List<String> getDistinctUnits() {
        return productRepository.findDistinctUnits();
    }

    public List<String> getDistinctLocations() {
        return productRepository.findDistinctLocations();
    }
}