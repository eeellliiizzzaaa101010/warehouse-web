package com.warehouse.controller;

import com.warehouse.dto.TransactionRequest;
import com.warehouse.dto.TransactionResponse;
import com.warehouse.entity.TransactionType;
import com.warehouse.service.TransactionService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    @PostMapping("/in")
    @ResponseStatus(HttpStatus.CREATED)
    public TransactionResponse stockIn(@Valid @RequestBody TransactionRequest request) {
        return transactionService.recordIn(request);
    }

    @PostMapping("/out")
    @ResponseStatus(HttpStatus.CREATED)
    public TransactionResponse stockOut(@Valid @RequestBody TransactionRequest request) {
        return transactionService.recordOut(request);
    }

    @GetMapping
    public List<TransactionResponse> movement(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return transactionService.movementReport(from, to);
    }

    @GetMapping("/recent")
    public List<TransactionResponse> recent(
            @RequestParam TransactionType type,
            @RequestParam(defaultValue = "20") int limit) {
        return transactionService.recent(type, limit);
    }
    @GetMapping("/product/{productId}")
    public ResponseEntity<List<TransactionResponse>> getByProduct(@PathVariable Long productId) {
        List<TransactionResponse> transactions = transactionService.getByProduct(productId);
        return ResponseEntity.ok(transactions);
    }
}
