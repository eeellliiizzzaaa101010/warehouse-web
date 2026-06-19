package com.warehouse.controller;

import com.warehouse.dto.*;
import com.warehouse.service.CodeGeneratorService;
import com.warehouse.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;
    private final CodeGeneratorService codeGeneratorService;

    public ProductController(ProductService productService, CodeGeneratorService codeGeneratorService) {
        this.productService = productService;
        this.codeGeneratorService = codeGeneratorService;
    }

    @GetMapping
    public List<ProductResponse> list(@RequestParam(required = false) String search) {
        return productService.list(search);
    }

    @GetMapping("/status")
    public InventoryStatusResponse status() {
        return productService.inventoryStatus();
    }

    @GetMapping("/low-stock")
    public List<ProductResponse> lowStock() {
        return productService.lowStockReport();
    }

    @GetMapping("/{id}")
    public ProductResponse get(@PathVariable Long id) {
        return productService.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductResponse create(@Valid @RequestBody ProductRequest request) {
        return productService.create(request);
    }

    @PutMapping("/{id}")
    public ProductResponse update(@PathVariable Long id, @Valid @RequestBody ProductRequest request) {
        return productService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        productService.delete(id);
    }

    @GetMapping("/next-code")
    public Map<String, String> getNextCode() {
        return Map.of("code", codeGeneratorService.generateNextCode());
    }

    @GetMapping("/count")
    public Map<String, Long> getCount() {
        return Map.of("count", productService.count());
    }

    // ========== متدهای جدید برای لیست پیشنهادی ==========
    @GetMapping("/units")
    public List<String> getUnits() {
        return productService.getDistinctUnits();
    }

    @GetMapping("/locations")
    public List<String> getLocations() {
        return productService.getDistinctLocations();
    }
}