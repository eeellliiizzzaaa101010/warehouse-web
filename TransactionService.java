package com.warehouse.service;

import com.warehouse.dto.TransactionRequest;
import com.warehouse.dto.TransactionResponse;
import com.warehouse.entity.Product;
import com.warehouse.entity.StockTransaction;
import com.warehouse.entity.TransactionType;
import com.warehouse.repository.ProductRepository;
import com.warehouse.repository.StockTransactionRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TransactionService {

    private final StockTransactionRepository transactionRepository;
    private final ProductRepository productRepository;

    public TransactionService(
            StockTransactionRepository transactionRepository,
            ProductRepository productRepository) {
        this.transactionRepository = transactionRepository;
        this.productRepository = productRepository;
    }

    @Transactional
    public TransactionResponse recordIn(TransactionRequest req) {
        return record(req, TransactionType.IN);
    }

    @Transactional
    public TransactionResponse recordOut(TransactionRequest req) {
        return record(req, TransactionType.OUT);
    }

    private TransactionResponse record(TransactionRequest req, TransactionType type) {
        Product product = productRepository.findById(req.getProductId())
                .orElseThrow(() -> new IllegalArgumentException("کالا یافت نشد"));

        BigDecimal qty = req.getQuantity();
        if (qty.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("تعداد باید بزرگ‌تر از صفر باشد");
        }

        BigDecimal newQty = type == TransactionType.IN
                ? product.getQuantity().add(qty)
                : product.getQuantity().subtract(qty);

        if (newQty.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("موجودی کافی نیست");
        }

        product.setQuantity(newQty);
        productRepository.save(product);

        StockTransaction tx = new StockTransaction();
        tx.setProduct(product);
        tx.setTransType(type);
        tx.setTransDate(req.getTransDate());
        tx.setQuantity(qty);
        tx.setParty(req.getParty() != null ? req.getParty().trim() : "");
        tx.setInvoiceNo(req.getInvoiceNo() != null ? req.getInvoiceNo().trim() : "");
        tx.setNote(req.getNote() != null ? req.getNote().trim() : "");

        // ========== ثبت قیمت (جدید) ==========
        if (type == TransactionType.IN) {
            tx.setBuyPrice(req.getBuyPrice() != null ? req.getBuyPrice() : BigDecimal.ZERO);
            tx.setSellPrice(BigDecimal.ZERO);
        } else {
            tx.setBuyPrice(BigDecimal.ZERO);
            tx.setSellPrice(req.getSellPrice() != null ? req.getSellPrice() : BigDecimal.ZERO);
        }

        return TransactionResponse.from(transactionRepository.save(tx));
    }

    public List<TransactionResponse> movementReport(LocalDate from, LocalDate to) {
        validateRange(from, to);
        return transactionRepository.findByDateRange(from, to).stream()
                .map(TransactionResponse::from)
                .collect(Collectors.toList());
    }

    public List<TransactionResponse> recent(TransactionType type, int limit) {
        return transactionRepository
                .findRecentByType(type, PageRequest.of(0, limit))
                .stream()
                .map(TransactionResponse::from)
                .collect(Collectors.toList());
    }

    private void validateRange(LocalDate from, LocalDate to) {
        if (from.isAfter(to)) {
            throw new IllegalArgumentException("تاریخ شروع نباید بعد از پایان باشد");
        }
    }
    public List<TransactionResponse> getByProduct(Long productId) {
        List<StockTransaction> transactions = transactionRepository.findByProductIdOrderByTransDateDesc(productId);
        return transactions.stream()
                .map(TransactionResponse::from)
                .collect(Collectors.toList());
    }
}