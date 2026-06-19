package com.warehouse.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.time.LocalDate;

public class TransactionRequest {
    @NotNull
    private Long productId;

    @NotNull
    private LocalDate transDate;

    @NotNull
    @Positive
    private BigDecimal quantity;

    private String party;
    private String invoiceNo;
    private String note;

    // ========== فیلدهای جدید قیمت ==========
    private BigDecimal buyPrice;
    private BigDecimal sellPrice;

    public TransactionRequest() {}

    public TransactionRequest(Long productId, LocalDate transDate, BigDecimal quantity,
                              String party, String invoiceNo, String note,
                              BigDecimal buyPrice, BigDecimal sellPrice) {
        this.productId = productId;
        this.transDate = transDate;
        this.quantity = quantity;
        this.party = party != null ? party : "";
        this.invoiceNo = invoiceNo != null ? invoiceNo : "";
        this.note = note != null ? note : "";
        this.buyPrice = buyPrice;
        this.sellPrice = sellPrice;
    }

    // Getters
    public Long getProductId() { return productId; }
    public LocalDate getTransDate() { return transDate; }
    public BigDecimal getQuantity() { return quantity; }
    public String getParty() { return party; }
    public String getInvoiceNo() { return invoiceNo; }
    public String getNote() { return note; }
    public BigDecimal getBuyPrice() { return buyPrice; }
    public BigDecimal getSellPrice() { return sellPrice; }

    // Setters
    public void setProductId(Long productId) { this.productId = productId; }
    public void setTransDate(LocalDate transDate) { this.transDate = transDate; }
    public void setQuantity(BigDecimal quantity) { this.quantity = quantity; }
    public void setParty(String party) { this.party = party != null ? party : ""; }
    public void setInvoiceNo(String invoiceNo) { this.invoiceNo = invoiceNo != null ? invoiceNo : ""; }
    public void setNote(String note) { this.note = note != null ? note : ""; }
    public void setBuyPrice(BigDecimal buyPrice) { this.buyPrice = buyPrice; }
    public void setSellPrice(BigDecimal sellPrice) { this.sellPrice = sellPrice; }
}