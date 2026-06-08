package com.nuroxa.watchstore.command;

import java.util.logging.Logger;

/**
 * Concrete command simulating Add to Cart logging and audit trailing.
 */
public class AddToCartCommand implements Command {

    private static final Logger LOGGER = Logger.getLogger(AddToCartCommand.class.getName());

    private final String userId;
    private final String watchId;
    private final int quantity;
    private boolean isExecuted = false;

    public AddToCartCommand(String userId, String watchId, int quantity) {
        this.userId = userId;
        this.watchId = watchId;
        this.quantity = quantity;
    }

    @Override
    public void execute() {
        isExecuted = true;
        LOGGER.info("Executed AddToCartCommand: Simulated adding " + quantity + " of watch " + watchId + " for user " + userId);
    }

    @Override
    public void undo() {
        isExecuted = false;
        LOGGER.info("Undone AddToCartCommand: Reverted adding watch " + watchId + " for user " + userId);
    }

    @Override
    public String getName() {
        return "Add To Cart";
    }

    @Override
    public Object getResult() {
        return "Simulated Cart Add success for user " + userId;
    }
}
