package com.nuroxa.watchstore.repository;

import com.nuroxa.watchstore.model.WishlistItem;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Spring Data MongoDB repository for WishlistItem entities.
 */
@Repository
public interface WishlistRepository extends MongoRepository<WishlistItem, String> {
    List<WishlistItem> findByUserId(String userId);
    Optional<WishlistItem> findByUserIdAndWatchId(String userId, String watchId);
    boolean existsByUserIdAndWatchId(String userId, String watchId);
    void deleteByUserIdAndWatchId(String userId, String watchId);
}
