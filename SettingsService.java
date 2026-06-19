package com.warehouse.service;

import com.warehouse.entity.AppSetting;
import com.warehouse.repository.AppSettingRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;

@Service
public class SettingsService {

    public static final String LOW_STOCK_KEY = "low_stock_threshold";

    private final AppSettingRepository repository;
    private final BigDecimal defaultThreshold;

    public SettingsService(
            AppSettingRepository repository,
            @Value("${warehouse.default-low-stock-threshold:10}") BigDecimal defaultThreshold) {
        this.repository = repository;
        this.defaultThreshold = defaultThreshold;
    }

    public BigDecimal getLowStockThreshold() {
        return repository.findById(LOW_STOCK_KEY)
                .map(s -> new BigDecimal(s.getSettingValue()))
                .orElse(defaultThreshold);
    }

    @Transactional
    public BigDecimal setLowStockThreshold(BigDecimal threshold) {
        repository.save(new AppSetting(LOW_STOCK_KEY, threshold.toPlainString()));
        return threshold;
    }

    @Transactional
    public void ensureDefaults() {
        if (repository.findById(LOW_STOCK_KEY).isEmpty()) {
            repository.save(new AppSetting(LOW_STOCK_KEY, defaultThreshold.toPlainString()));
        }
    }
}
