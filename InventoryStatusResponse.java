package com.warehouse.dto;

import java.math.BigDecimal;
import java.util.List;

public record InventoryStatusResponse(
        BigDecimal threshold,
        int lowStockCount,
        List<String> lowStockNames,
        String message
) {}
