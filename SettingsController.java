package com.warehouse.controller;

import com.warehouse.dto.ThresholdRequest;
import com.warehouse.service.SettingsService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/settings")
public class SettingsController {

    private final SettingsService settingsService;

    public SettingsController(SettingsService settingsService) {
        this.settingsService = settingsService;
    }

    @GetMapping("/low-stock-threshold")
    public Map<String, BigDecimal> get() {
        return Map.of("threshold", settingsService.getLowStockThreshold());
    }

    @PutMapping("/low-stock-threshold")
    public Map<String, BigDecimal> set(@Valid @RequestBody ThresholdRequest request) {
        return Map.of("threshold", settingsService.setLowStockThreshold(request.getThreshold()));
    }
}