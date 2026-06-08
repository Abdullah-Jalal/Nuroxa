package com.nuroxa.watchstore.command;

/**
 * ============================================================================
 * DESIGN PATTERN: COMMAND PATTERN (Behavioral GoF Pattern) - Interface
 * ============================================================================
 * Encapsulates a request as an object, allowing parameterization of clients,
 * queuing, history logging, and undoable operations.
 * ============================================================================
 */
public interface Command {
    void execute();
    void undo();
    String getName();
    Object getResult();
}
