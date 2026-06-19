package com.warehouse.service;

import com.warehouse.repository.ProductRepository;
import org.springframework.stereotype.Service;

@Service
public class CodeGeneratorService {

    private final ProductRepository productRepository;

    public CodeGeneratorService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public String generateNextCode() {
        Integer maxCode = productRepository.findMaxCodeAsNumber();
        if (maxCode == null) {
            // اولین کالا: null برگردان تا کاربر خودش کد را وارد کند
            return null;
        }
        // کد بعدی = آخرین کد + 1
        return String.valueOf(maxCode + 1);
    }
}