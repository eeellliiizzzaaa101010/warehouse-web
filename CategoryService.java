package com.warehouse.service;

import com.warehouse.entity.Category;
import com.warehouse.repository.CategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public List<Category> getCategoryTree() {
        List<Category> roots = categoryRepository.findRootCategories();
        for (Category root : roots) {
            loadChildren(root);
        }
        return roots;
    }

    private void loadChildren(Category parent) {
        List<Category> children = categoryRepository.findByParentId(parent.getId());
        parent.setChildren(children);
        for (Category child : children) {
            loadChildren(child);
        }
    }

    @Transactional
    public Category createCategory(String name, Long parentId) {
        Category parent = parentId != null ? categoryRepository.findById(parentId).orElse(null) : null;
        int level = parent != null ? parent.getLevel() + 1 : 0;
        Category category = new Category(name, parentId, level);
        return categoryRepository.save(category);
    }

    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    @Transactional
    public void deleteCategory(Long id) {
        // حذف زیردسته‌ها
        List<Category> children = categoryRepository.findByParentId(id);
        for (Category child : children) {
            deleteCategory(child.getId());
        }
        categoryRepository.deleteById(id);
    }

    public Optional<Category> getCategoryById(Long id) {
        return categoryRepository.findById(id);
    }

    public Category findByName(String name) {
        return categoryRepository.findByName(name).orElse(null);
    }
}