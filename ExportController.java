package com.warehouse.controller;

import com.warehouse.dto.ProductResponse;
import com.warehouse.dto.TransactionResponse;
import com.warehouse.service.ProductService;
import com.warehouse.service.TransactionService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.TimeZone;

@RestController
@RequestMapping("/api/export")
public class ExportController {

    private final TransactionService transactionService;
    private final ProductService productService;

    public ExportController(TransactionService transactionService, ProductService productService) {
        this.transactionService = transactionService;
        this.productService = productService;
    }

    // ========== تبدیل تاریخ میلادی به شمسی با استفاده از Calendar ==========
    private String toJalali(String dateStr) {
        if (dateStr == null || dateStr.isEmpty()) return "";
        try {
            // تبدیل String به Date
            SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd");
            Date date = sdf.parse(dateStr);

            // تنظیم Calendar
            Calendar cal = Calendar.getInstance();
            cal.setTime(date);

            int gy = cal.get(Calendar.YEAR);
            int gm = cal.get(Calendar.MONTH) + 1;
            int gd = cal.get(Calendar.DAY_OF_MONTH);

            // آرایه روزهای ماه‌های میلادی و شمسی
            int[] gDaysInMonth = {0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
            int[] jDaysInMonth = {0, 31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 29};

            // محاسبه روزهای گذشته از سال میلادی
            int gy2 = (gm > 2) ? gy + 1 : gy;
            int days = 355666 + (365 * gy2) + ((gy2 + 3) / 4) - ((gy2 + 99) / 100) + ((gy2 + 399) / 400);
            days += gd;
            for (int i = 0; i < gm; i++) {
                days += gDaysInMonth[i];
            }

            // محاسبه سال و ماه و روز شمسی
            int jy = -1595 + (33 * (days / 12053));
            days %= 12053;
            int jm = (days / 31);
            days %= 31;
            if (jm > 5) {
                jm = (jm - 5) / 2 + 6;
            }
            int jd = days + 1;

            return String.format("%04d/%02d/%02d", jy, jm, jd);
        } catch (Exception e) {
            return dateStr;
        }
    }

    @GetMapping(value = "/movement.csv", produces = "text/csv; charset=UTF-8")
    public ResponseEntity<byte[]> exportMovement(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        List<TransactionResponse> rows = transactionService.movementReport(from, to);
        StringBuilder sb = new StringBuilder();
        sb.append("\uFEFF");
        sb.append("تاریخ,نوع,کد,نام,تعداد,طرف,فاکتور,توضیح\n");
        for (TransactionResponse r : rows) {
            sb.append(csv(r.getTransDate())).append(',')
                    .append(csv(r.getTransTypeLabel())).append(',')
                    .append(csv(r.getProductCode())).append(',')
                    .append(csv(r.getProductName())).append(',')
                    .append(csv(r.getQuantity())).append(',')
                    .append(csv(r.getParty())).append(',')
                    .append(csv(r.getInvoiceNo())).append(',')
                    .append(csv(r.getNote())).append('\n');
        }
        return csvResponse("movement_" + from + "_" + to + ".csv", sb.toString());
    }

    @GetMapping(value = "/low-stock.csv", produces = "text/csv; charset=UTF-8")
    public ResponseEntity<byte[]> exportLowStock() {
        List<ProductResponse> rows = productService.lowStockReport();
        StringBuilder sb = new StringBuilder();
        sb.append("\uFEFF");
        sb.append("کد,نام,دسته,موجودی,قفسه,قیمت خرید,قیمت فروش,تاریخ انقضا\n");
        for (ProductResponse r : rows) {
            String categoryValue = "";
            if (r.getCategoryName() != null && !r.getCategoryName().isEmpty()) {
                categoryValue = r.getCategoryName();
            } else if (r.getCategory() != null && !r.getCategory().isEmpty()) {
                categoryValue = r.getCategory();
            }

            String expiryDate = r.getExpiryDate() != null ? toJalali(r.getExpiryDate()) : "";

            sb.append(csv(r.getCode())).append(',')
                    .append(csv(r.getName())).append(',')
                    .append(csv(categoryValue)).append(',')
                    .append(csv(r.getQuantity())).append(',')
                    .append(csv(r.getShelfLocation())).append(',')
                    .append(csv(r.getBuyPrice())).append(',')
                    .append(csv(r.getSellPrice())).append(',')
                    .append(csv(expiryDate)).append('\n');
        }
        return csvResponse("low_stock.csv", sb.toString());
    }

    private static String csv(Object value) {
        if (value == null) return "";
        String s = value.toString();
        if (s.contains(",") || s.contains("\"") || s.contains("\n")) {
            return "\"" + s.replace("\"", "\"\"") + "\"";
        }
        return s;
    }

    private static ResponseEntity<byte[]> csvResponse(String filename, String content) {
        byte[] bytes = content.getBytes(StandardCharsets.UTF_8);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .body(bytes);
    }

    // ========== متدهای خروجی اکسل ==========

    @GetMapping(value = "/movement.xlsx", produces = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
    public ResponseEntity<byte[]> exportMovementExcel(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) throws IOException {

        List<TransactionResponse> rows = transactionService.movementReport(from, to);

        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("گزارش گردش کالا");

            Row header = sheet.createRow(0);
            String[] columns = {"تاریخ", "نوع", "کد", "نام", "تعداد", "طرف", "فاکتور", "توضیح"};
            CellStyle headerStyle = workbook.createCellStyle();
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerStyle.setFont(headerFont);

            for (int i = 0; i < columns.length; i++) {
                Cell cell = header.createCell(i);
                cell.setCellValue(columns[i]);
                cell.setCellStyle(headerStyle);
            }

            int rowNum = 1;
            for (TransactionResponse r : rows) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(r.getTransDate() != null ? r.getTransDate().toString() : "");
                row.createCell(1).setCellValue(r.getTransTypeLabel() != null ? r.getTransTypeLabel() : "");
                row.createCell(2).setCellValue(r.getProductCode() != null ? r.getProductCode() : "");
                row.createCell(3).setCellValue(r.getProductName() != null ? r.getProductName() : "");
                row.createCell(4).setCellValue(r.getQuantity() != null ? r.getQuantity().doubleValue() : 0);
                row.createCell(5).setCellValue(r.getParty() != null ? r.getParty() : "");
                row.createCell(6).setCellValue(r.getInvoiceNo() != null ? r.getInvoiceNo() : "");
                row.createCell(7).setCellValue(r.getNote() != null ? r.getNote() : "");
            }

            for (int i = 0; i < columns.length; i++) {
                sheet.autoSizeColumn(i);
            }

            workbook.write(out);
            return excelResponse(out.toByteArray(), "movement_" + from + "_" + to + ".xlsx");
        }
    }

    @GetMapping(value = "/products.xlsx", produces = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
    public ResponseEntity<byte[]> exportProductsExcel() throws IOException {
        List<ProductResponse> rows = productService.list("");

        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("لیست کالاها");

            Row header = sheet.createRow(0);
            String[] columns = {"کد", "نام", "دسته", "موجودی", "واحد", "قفسه", "قیمت خرید", "قیمت فروش", "تاریخ انقضا", "وضعیت"};
            CellStyle headerStyle = workbook.createCellStyle();
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerStyle.setFont(headerFont);

            for (int i = 0; i < columns.length; i++) {
                Cell cell = header.createCell(i);
                cell.setCellValue(columns[i]);
                cell.setCellStyle(headerStyle);
            }

            int rowNum = 1;
            for (ProductResponse r : rows) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(r.getCode() != null ? r.getCode() : "");
                row.createCell(1).setCellValue(r.getName() != null ? r.getName() : "");

                String categoryDisplay = "";
                if (r.getCategoryName() != null && !r.getCategoryName().isEmpty()) {
                    categoryDisplay = r.getCategoryName();
                } else if (r.getCategory() != null && !r.getCategory().isEmpty()) {
                    categoryDisplay = r.getCategory();
                }
                row.createCell(2).setCellValue(categoryDisplay);

                row.createCell(3).setCellValue(r.getQuantity() != null ? r.getQuantity().doubleValue() : 0);
                row.createCell(4).setCellValue(r.getUnit() != null ? r.getUnit() : "piece");
                row.createCell(5).setCellValue(r.getShelfLocation() != null ? r.getShelfLocation() : "");
                row.createCell(6).setCellValue(r.getBuyPrice() != null ? r.getBuyPrice().doubleValue() : 0);
                row.createCell(7).setCellValue(r.getSellPrice() != null ? r.getSellPrice().doubleValue() : 0);

                // ========== تبدیل تاریخ انقضا به شمسی ==========
                String expiryDate = r.getExpiryDate() != null ? toJalali(r.getExpiryDate()) : "";
                row.createCell(8).setCellValue(expiryDate);

                row.createCell(9).setCellValue(r.isActive() ? "فعال" : "غیرفعال");
            }

            for (int i = 0; i < columns.length; i++) {
                sheet.autoSizeColumn(i);
            }

            workbook.write(out);
            return excelResponse(out.toByteArray(), "products.xlsx");
        }
    }

    @GetMapping(value = "/low-stock.xlsx", produces = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
    public ResponseEntity<byte[]> exportLowStockExcel() throws IOException {
        List<ProductResponse> rows = productService.lowStockReport();

        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("کالاهای کم‌موجود");

            Row header = sheet.createRow(0);
            String[] columns = {"کد", "نام", "دسته", "موجودی", "قفسه", "قیمت خرید", "قیمت فروش", "تاریخ انقضا"};
            CellStyle headerStyle = workbook.createCellStyle();
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerStyle.setFont(headerFont);

            for (int i = 0; i < columns.length; i++) {
                Cell cell = header.createCell(i);
                cell.setCellValue(columns[i]);
                cell.setCellStyle(headerStyle);
            }

            int rowNum = 1;
            for (ProductResponse r : rows) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(r.getCode() != null ? r.getCode() : "");
                row.createCell(1).setCellValue(r.getName() != null ? r.getName() : "");

                String categoryDisplay = "";
                if (r.getCategoryName() != null && !r.getCategoryName().isEmpty()) {
                    categoryDisplay = r.getCategoryName();
                } else if (r.getCategory() != null && !r.getCategory().isEmpty()) {
                    categoryDisplay = r.getCategory();
                }
                row.createCell(2).setCellValue(categoryDisplay);

                row.createCell(3).setCellValue(r.getQuantity() != null ? r.getQuantity().doubleValue() : 0);
                row.createCell(4).setCellValue(r.getShelfLocation() != null ? r.getShelfLocation() : "");
                row.createCell(5).setCellValue(r.getBuyPrice() != null ? r.getBuyPrice().doubleValue() : 0);
                row.createCell(6).setCellValue(r.getSellPrice() != null ? r.getSellPrice().doubleValue() : 0);

                // ========== تبدیل تاریخ انقضا به شمسی ==========
                String expiryDate = r.getExpiryDate() != null ? toJalali(r.getExpiryDate()) : "";
                row.createCell(7).setCellValue(expiryDate);
            }

            for (int i = 0; i < columns.length; i++) {
                sheet.autoSizeColumn(i);
            }

            workbook.write(out);
            return excelResponse(out.toByteArray(), "low_stock.xlsx");
        }
    }

    private static ResponseEntity<byte[]> excelResponse(byte[] bytes, String filename) {
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(bytes);
    }
}