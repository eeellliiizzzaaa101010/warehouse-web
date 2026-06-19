package com.warehouse.controller;

import com.warehouse.entity.Setting;
import com.warehouse.repository.SettingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/settings")
@CrossOrigin(origins = "http://localhost:5173")
public class SettingController {

    @Autowired
    private SettingRepository settingRepository;

    @GetMapping
    public Map<String, String> getAllSettings() {
        List<Setting> settings = settingRepository.findAll();
        Map<String, String> result = new HashMap<>();
        for (Setting s : settings) {
            result.put(s.getKey(), s.getValue());
        }
        return result;
    }

    @PutMapping
    public Map<String, String> updateSettings(@RequestBody Map<String, String> settings) {
        for (Map.Entry<String, String> entry : settings.entrySet()) {
            Setting setting = settingRepository.findByKey(entry.getKey())
                    .orElse(new Setting(entry.getKey(), entry.getValue()));
            setting.setValue(entry.getValue());
            settingRepository.save(setting);
        }
        return getAllSettings();
    }
}