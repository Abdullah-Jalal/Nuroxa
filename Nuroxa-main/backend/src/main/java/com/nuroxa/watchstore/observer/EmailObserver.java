package com.nuroxa.watchstore.observer;

import java.util.List;
import java.util.logging.Logger;

/**
 * Concrete observer simulating email notification dispatch.
 */
public class EmailObserver implements Observer {

    private static final Logger LOGGER = Logger.getLogger(EmailObserver.class.getName());

    private final String email;
    private final List<String> notificationLog;

    public EmailObserver(String email, List<String> notificationLog) {
        this.email = email;
        this.notificationLog = notificationLog;
    }

    @Override
    public void update(String watchName, double oldPrice, double newPrice) {
        String message = String.format("Notification sent to %s: The watch '%s' price dropped from $%.2f to $%.2f!",
                email, watchName, oldPrice, newPrice);
        LOGGER.info(message);
        notificationLog.add(message);
    }
}
