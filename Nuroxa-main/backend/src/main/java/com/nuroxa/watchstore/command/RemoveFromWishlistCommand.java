package com.nuroxa.watchstore.command;

import com.nuroxa.watchstore.model.WishlistItem;
import com.nuroxa.watchstore.repository.WishlistRepository;

import java.util.logging.Logger;

/**
 * Concrete command implementing Remove from Wishlist behavior.
 */
public class RemoveFromWishlistCommand implements Command {

    private static final Logger LOGGER = Logger.getLogger(RemoveFromWishlistCommand.class.getName());

    private final WishlistRepository wishlistRepository;
    private final String userId;
    private final String watchId;
    private WishlistItem deletedItem;
    private boolean isExecuted = false;

    public RemoveFromWishlistCommand(WishlistRepository wishlistRepository, String userId, String watchId) {
        this.wishlistRepository = wishlistRepository;
        this.userId = userId;
        this.watchId = watchId;
    }

    @Override
    public void execute() {
        wishlistRepository.findByUserIdAndWatchId(userId, watchId).ifPresent(item -> {
            deletedItem = item;
            wishlistRepository.deleteById(item.getId());
            isExecuted = true;
            LOGGER.info("Executed RemoveFromWishlistCommand: Removed item ID " + item.getId());
        });
    }

    @Override
    public void undo() {
        if (deletedItem != null) {
            WishlistItem item = new WishlistItem(deletedItem.getUserId(), deletedItem.getWatchId());
            item.setId(deletedItem.getId());
            wishlistRepository.save(item);
            isExecuted = false;
            LOGGER.info("Undone RemoveFromWishlistCommand: Restored item ID " + deletedItem.getId());
        }
    }

    @Override
    public String getName() {
        return "Remove From Wishlist";
    }

    @Override
    public Object getResult() {
        return isExecuted ? "Item removed" : "No item to remove";
    }
}
