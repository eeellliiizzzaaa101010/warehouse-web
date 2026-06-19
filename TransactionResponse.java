package com.warehouse.dto;

import com.warehouse.entity.StockTransaction;
import com.warehouse.entity.TransactionType;
import java.math.BigDecimal;
import java.time.LocalDate;

public class TransactionResponse {
    private Long id;
    private LocalDate transDate;
    private String transTypeLabel;
    private String productCode;
    private String productName;
    private BigDecimal quantity;
    private String party;
    private String invoiceNo;
    private String note;

    // ========== فیلدهای جدید قیمت ==========
    private BigDecimal buyPrice;
    private BigDecimal sellPrice;

    public TransactionResponse() {}

    public TransactionResponse(Long id, LocalDate transDate, String transTypeLabel,
                               String productCode, String productName, BigDecimal quantity,
                               String party, String invoiceNo, String note,
                               BigDecimal buyPrice, BigDecimal sellPrice) {
        this.id = id;
        this.transDate = transDate;
        this.transTypeLabel = transTypeLabel;
        this.productCode = productCode;
        this.productName = productName;
        this.quantity = quantity;
        this.party = party;
        this.invoiceNo = invoiceNo;
        this.note = note;
        this.buyPrice = buyPrice;
        this.sellPrice = sellPrice;
    }

    public static TransactionResponse from(StockTransaction tx) {
        return new TransactionResponse(
                tx.getId(),
                tx.getTransDate(),
                tx.getTransType() == TransactionType.IN ? "ورود" : "خروج",
                tx.getProduct().getCode(),
                tx.getProduct().getName(),
                tx.getQuantity(),
                tx.getParty(),
                tx.getInvoiceNo(),
                tx.getNote(),
                tx.getBuyPrice(),
                tx.getSellPrice()
        );
    }

    // Getters
    public Long getId() { return id; }
    public LocalDate getTransDate() { return transDate; }
    public String getTransTypeLabel() { return transTypeLabel; }
    public String getProductCode() { return productCode; }
    public String getProductName() { return productName; }
    public BigDecimal getQuantity() { return quantity; }
    public String getParty() { return party; }
    public String getInvoiceNo() { return invoiceNo; }
    public String getNote() { return note; }
    public BigDecimal getBuyPrice() { return buyPrice; }
    public BigDecimal getSellPrice() { return sellPrice; }
}