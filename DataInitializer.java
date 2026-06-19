package com.warehouse.config;

import com.warehouse.entity.User;
import com.warehouse.repository.UserRepository;
import com.warehouse.service.SettingsService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final SettingsService settingsService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(SettingsService settingsService,
                           UserRepository userRepository,
                           PasswordEncoder passwordEncoder) {
        this.settingsService = settingsService;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        // تنظیمات پیش‌فرض
        settingsService.ensureDefaults();

        // ایجاد کاربر ادمین پیش‌فرض
        createDefaultUsers();
    }

    private void createDefaultUsers() {
        // کاربر ادمین
        if (!userRepository.existsByUsername("admin")) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setPassword(passwordEncoder.encode("123456"));
            admin.setFullName("مدیر سیستم");
            admin.setRole("ADMIN");
            userRepository.save(admin);
            System.out.println("✅ کاربر ادمین ساخته شد - username: admin, password: 123456");
        }

        // کاربر کارمند انبار
        if (!userRepository.existsByUsername("staff")) {
            User staff = new User();
            staff.setUsername("staff");
            staff.setPassword(passwordEncoder.encode("123456"));
            staff.setFullName("کارمند انبار");
            staff.setRole("STAFF");
            userRepository.save(staff);
            System.out.println("✅ کاربر کارمند ساخته شد - username: staff, password: 123456");
        }

        // کاربر مشاهده‌کننده
        if (!userRepository.existsByUsername("viewer")) {
            User viewer = new User();
            viewer.setUsername("viewer");
            viewer.setPassword(passwordEncoder.encode("123456"));
            viewer.setFullName("بازدیدکننده");
            viewer.setRole("VIEWER");
            userRepository.save(viewer);
            System.out.println("✅ کاربر بازدیدکننده ساخته شد - username: viewer, password: 123456");
        }
    }
}