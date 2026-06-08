package com.nuroxa.watchstore.repository;

import com.nuroxa.watchstore.model.PriceAlertSubscription;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Spring Data MongoDB repository for PriceAlertSubscription entities.
 */
@Repository
public interface PriceAlertRepository extends MongoRepository<PriceAlertSubscription, String> {
    List<PriceAlertSubscription> findByWatchId(String watchId);
    Optional<PriceAlertSubscription> findByWatchIdAndEmail(String watchId, String email);
    boolean existsByWatchIdAndEmail(String watchId, String email);
    void deleteByWatchIdAndEmail(String watchId, String email);
}
