package com.nuroxa.watchstore.service;

import com.nuroxa.watchstore.factory.WatchFactory;
import com.nuroxa.watchstore.model.Watch;
import com.nuroxa.watchstore.model.WatchType;
import com.nuroxa.watchstore.repository.WatchRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Service tier managing Watch business logic.
 * Integrates Factory Pattern to map general DB documents to concrete subclasses.
 */
@Service
public class WatchService {

    private final WatchRepository watchRepository;

    @Autowired
    public WatchService(WatchRepository watchRepository) {
        this.watchRepository = watchRepository;
    }

    /**
     * Retrieves all watches and maps them to concrete subclass instances using WatchFactory.
     */
    public List<Watch> getAllWatches() {
        return watchRepository.findAll().stream()
                .map(this::convertToSubclass)
                .collect(Collectors.toList());
    }

    /**
     * Retrieves a watch by ID and maps it to its concrete subclass.
     */
    public Optional<Watch> getWatchById(String id) {
        return watchRepository.findById(id).map(this::convertToSubclass);
    }

    /**
     * Retrieves a watch by SKU and maps it to its concrete subclass.
     */
    public Optional<Watch> getWatchBySku(String sku) {
        return watchRepository.findBySku(sku).map(this::convertToSubclass);
    }

    /**
     * Saves a watch entity directly.
     */
    public Watch saveWatch(Watch watch) {
        return watchRepository.save(watch);
    }

    /**
     * Helper to map a base Watch document to its specialized subclass (Analog/Digital/Smart)
     * using the Factory Pattern.
     */
    private Watch convertToSubclass(Watch dbWatch) {
        if (dbWatch == null) return null;
        
        String typeStr = dbWatch.getType() != null ? dbWatch.getType().name() : "ANALOG";
        Watch concreteWatch = WatchFactory.createWatch(typeStr);
        
        // Copy fields
        concreteWatch.setId(dbWatch.getId());
        concreteWatch.setSku(dbWatch.getSku());
        concreteWatch.setName(dbWatch.getName());
        concreteWatch.setBrand(dbWatch.getBrand());
        concreteWatch.setPrice(dbWatch.getPrice());
        concreteWatch.setStockQuantity(dbWatch.getStockQuantity());
        concreteWatch.setSpecifications(dbWatch.getSpecifications());
        concreteWatch.setImageUrl(dbWatch.getImageUrl());
        concreteWatch.setPackagingType(dbWatch.getPackagingType());
        
        return concreteWatch;
    }
}
