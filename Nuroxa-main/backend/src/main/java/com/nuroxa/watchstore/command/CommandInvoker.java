package com.nuroxa.watchstore.command;

import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.Stack;
import java.util.concurrent.ConcurrentHashMap;
import java.util.logging.Logger;

/**
 * ============================================================================
 * DESIGN PATTERN: COMMAND PATTERN - Invoker
 * ============================================================================
 * Executes concrete commands and records their execution history on a per-user basis.
 * Provides the core undo capabilities back to controllers.
 * ============================================================================
 */
@Component
public class CommandInvoker {

    private static final Logger LOGGER = Logger.getLogger(CommandInvoker.class.getName());

    // Thread-safe map storing history stacks for each user ID.
    private final Map<String, Stack<Command>> userHistories = new ConcurrentHashMap<>();

    /**
     * Executes the target command and records it in history.
     */
    public void executeCommand(String userId, Command command) {
        command.execute();
        userHistories.computeIfAbsent(userId, k -> new Stack<>()).push(command);
        LOGGER.info("CommandInvoker executed: " + command.getName() + " for user " + userId);
    }

    /**
     * Reverts the last command executed by the specified user.
     */
    public boolean undoLastCommand(String userId) {
        Stack<Command> history = userHistories.get(userId);
        if (history != null && !history.isEmpty()) {
            Command command = history.pop();
            command.undo();
            LOGGER.info("CommandInvoker undid: " + command.getName() + " for user " + userId);
            return true;
        }
        LOGGER.warning("No commands in history to undo for user: " + userId);
        return false;
    }
}
