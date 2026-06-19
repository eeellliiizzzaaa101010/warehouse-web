package com.warehouse.controller;

import com.warehouse.entity.Category;
import com.warehouse.entity.Product;
import com.warehouse.repository.CategoryRepository;
import com.warehouse.repository.ProductRepository;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/excel")
public class ExcelController {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ExcelController(ProductRepository productRepository, CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    // ========== خروجی اکسل ==========
    @GetMapping("/export/products")
    public ResponseEntity<byte[]> exportProductsToExcel() throws IOException {
        List<Product> products = productRepository.findAll();

        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("کالاها");

            Row header = sheet.createRow(0);
            CellStyle headerStyle = workbook.createCellStyle();
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerStyle.setFont(headerFont);

            String[] columns = {"کد کالا", "نام کالا", "گروه", "واحد", "مکان", "موجودی", "نقطه سفارش", "تاریخ انقضا"};
            for (int i = 0; i < columns.length; i++) {
                Cell cell = header.createCell(i);
                cell.setCellValue(columns[i]);
                cell.setCellStyle(headerStyle);
            }

            int rowNum = 1;
            for (Product p : products) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(p.getCode());
                row.createCell(1).setCellValue(p.getName());

                String categoryName = "";
                if (p.getCategory() != null) {
                    categoryName = p.getCategory().getName();
                }
                row.createCell(2).setCellValue(categoryName);

                row.createCell(3).setCellValue(getUnitLabel(p.getUnit()));
                row.createCell(4).setCellValue(p.getShelfLocation() != null ? p.getShelfLocation() : "");
                row.createCell(5).setCellValue(p.getQuantity().doubleValue());
                row.createCell(6).setCellValue(p.getMinStockThreshold() != null ? p.getMinStockThreshold() : 10);
                row.createCell(7).setCellValue(p.getExpiryDate() != null ? p.getExpiryDate() : "");
            }

            for (int i = 0; i < columns.length; i++) {
                sheet.autoSizeColumn(i);
            }

            workbook.write(out);
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=products.xlsx")
                    .contentType(MediaType.APPLICATION_OCTET_STREAM)
                    .body(out.toByteArray());
        }
    }

    // ========== ورود از اکسل ==========
    @PostMapping("/import/products")
    public ResponseEntity<?> importProductsFromExcel(@RequestParam("file") MultipartFile file) {
        try {
            List<Product> importedProducts = new ArrayList<>();
            Workbook workbook = new XSSFWorkbook(file.getInputStream());
            Sheet sheet = workbook.getSheetAt(0);

            for (int i = 1; i <= sheet.getLastRowNum(); i++) {
                Row row = sheet.getRow(i);
                if (row == null) continue;

                Product product = new Product();
                product.setCode(getCellValue(row, 0));
                product.setName(getCellValue(row, 1));

                // ========== اصلاح شده با orElse(null) ==========
                String categoryName = getCellValue(row, 2);
                if (!categoryName.isEmpty()) {
                    Category category = categoryRepository.findByName(categoryName).orElse(null);
                    product.setCategory(category);
                }

                product.setUnit(getUnitCode(getCellValue(row, 3)));
                product.setShelfLocation(getCellValue(row, 4));

                String quantityStr = getCellValue(row, 5);
                if (!quantityStr.isEmpty()) {
                    product.setQuantity(new BigDecimal(quantityStr));
                }

                String thresholdStr = getCellValue(row, 6);
                if (!thresholdStr.isEmpty()) {
                    product.setMinStockThreshold(Integer.parseInt(thresholdStr));
                }

                product.setExpiryDate(getCellValue(row, 7));
                product.setActive(true);

                if (!productRepository.existsByCode(product.getCode())) {
                    importedProducts.add(product);
                }
            }

            workbook.close();
            productRepository.saveAll(importedProducts);

            return ResponseEntity.ok(Map.of("message", importedProducts.size() + " کالا با موفقیت وارد شد"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", "خطا در وارد کردن فایل: " + e.getMessage()));
        }
    }

    private String getCellValue(Row row, int index) {
        Cell cell = row.getCell(index);
        if (cell == null) return "";
        switch (cell.getCellType()) {
            case STRING: return cell.getStringCellValue();
            case NUMERIC: return String.valueOf((long) cell.getNumericCellValue());
            default: return "";
        }
    }

    private String getUnitLabel(String unit) {
        switch(unit) {
            case "piece": return "عدد";
            case "kg": return "کیلوگرم";
            case "meter": return "متر";
            case "box": return "کارتن";
            default: return unit;
        }
    }

    private String getUnitCode(String label) {
        switch(label) {
            case "عدد": return "piece";
            case "کیلوگرم": return "kg";
            case "متر": return "meter";
            case "کارتن": return "box";
            default: return "piece";
        }
    }
}