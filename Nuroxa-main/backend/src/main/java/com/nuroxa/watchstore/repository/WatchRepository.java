package com.nuroxa.watchstore.repository;

import com.nuroxa.watchstore.model.Watch;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Spring Data MongoDB repository for Watch entities.
 */
@Repository
public interface WatchRepository extends MongoRepository<Watch, String> {
    Optional<Watch> findBySku(String sku);
    boolean existsBySku(String sku);
}
