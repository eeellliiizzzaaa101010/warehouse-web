package com.warehouse.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "stock_transactions")
public class StockTransaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id")
    private Product product;

    @Enumerated(EnumType.STRING)
    @Column(name = "trans_type", nullable = false, length = 8)
    private TransactionType transType;

    @Column(name = "trans_date", nullable = false)
    private LocalDate transDate;

    @Column(nullable = false, precision = 14, scale = 3)
    private BigDecimal quantity;

    @Column(length = 255)
    private String party = "";

    @Column(name = "invoice_no", length = 128)
    private String invoiceNo = "";

    @Column(length = 512)
    private String note = "";

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    // ========== فیلدهای جدید قیمت ==========
    @Column(name = "buy_price", precision = 15, scale = 2)
    private BigDecimal buyPrice = BigDecimal.ZERO;

    @Column(name = "sell_price", precision = 15, scale = 2)
    private BigDecimal sellPrice = BigDecimal.ZERO;

    @PrePersist
    void onCreate() {
        createdAt = Instant.now();
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }
    public TransactionType getTransType() { return transType; }
    public void setTransType(TransactionType transType) { this.transType = transType; }
    public LocalDate getTransDate() { return transDate; }
    public void setTransDate(LocalDate transDate) { this.transDate = transDate; }
    public BigDecimal getQuantity() { return quantity; }
    public void setQuantity(BigDecimal quantity) { this.quantity = quantity; }
    public String getParty() { return party; }
    public void setParty(String party) { this.party = party; }
    public String getInvoiceNo() { return invoiceNo; }
    public void setInvoiceNo(String invoiceNo) { this.invoiceNo = invoiceNo; }
    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public BigDecimal getBuyPrice() { return buyPrice; }
    public void setBuyPrice(BigDecimal buyPrice) { this.buyPrice = buyPrice; }
    public BigDecimal getSellPrice() { return sellPrice; }
    public void setSellPrice(BigDecimal sellPrice) { this.sellPrice = sellPrice; }
}