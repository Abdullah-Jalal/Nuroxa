package com.nuroxa.watchstore.command;

import com.nuroxa.watchstore.model.WishlistItem;
import com.nuroxa.watchstore.repository.WishlistRepository;

import java.util.logging.Logger;

/**
 * Concrete command implementing Add to Wishlist behavior.
 */
public class AddToWishlistCommand implements Command {

    private static final Logger LOGGER = Logger.getLogger(AddToWishlistCommand.class.getName());

    private final WishlistRepository wishlistRepository;
    private final String userId;
    private final String watchId;
    private WishlistItem resultItem;
    private boolean isUndone = false;

    public AddToWishlistCommand(WishlistRepository wishlistRepository, String userId, String watchId) {
        this.wishlistRepository = wishlistRepository;
        this.userId = userId;
        this.watchId = watchId;
    }

    @Override
    public void execute() {
        if (wishlistRepository.existsByUserIdAndWatchId(userId, watchId)) {
            LOGGER.info("Item already exists in wishlist. Skipping saving.");
            resultItem = wishlistRepository.findByUserIdAndWatchId(userId, watchId).orElse(null);
            return;
        }

        WishlistItem item = new WishlistItem(userId, watchId);
        resultItem = wishlistRepository.save(item);
        LOGGER.info("Executed AddToWishlistCommand: Saved item ID " + resultItem.getId());
    }

    @Override
    public void undo() {
        if (resultItem != null) {
            wishlistRepository.deleteById(resultItem.getId());
            isUndone = true;
            LOGGER.info("Undone AddToWishlistCommand: Removed item ID " + resultItem.getId());
        }
    }

    @Override
    public String getName() {
        return "Add To Wishlist";
    }

    @Override
    public Object getResult() {
        return isUndone ? null : resultItem;
    }
}
