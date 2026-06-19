package com.warehouse.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "documents")
public class Document {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String description;
    private LocalDate date;
    private String person;
    private String documentType; // "ورود" یا "خروج"
    private String documentNumber;

    // سازنده پیش‌فرض
    public Document() {}

    // سازنده با پارامترها
    public Document(String description, LocalDate date, String person, String documentType, String documentNumber) {
        this.description = description;
        this.date = date;
        this.person = person;
        this.documentType = documentType;
        this.documentNumber = documentNumber;
    }

    // getter و setterها
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }

    public String getPerson() { return person; }
    public void setPerson(String person) { this.person = person; }

    public String getDocumentType() { return documentType; }
    public void setDocumentType(String documentType) { this.documentType = documentType; }

    public String getDocumentNumber() { return documentNumber; }
    public void setDocumentNumber(String documentNumber) { this.documentNumber = documentNumber; }
}