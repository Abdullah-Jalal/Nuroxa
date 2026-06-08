package com.nuroxa.watchstore.config;

import java.util.logging.Logger;

/**
 * ============================================================================
 * DESIGN PATTERN: SINGLETON PATTERN (Creational GoF Pattern)
 * ============================================================================
 * This class implements a thread-safe Singleton pattern to manage database 
 * connection properties, states, and configurations globally.
 * 
 * Thread safety is guaranteed using the Double-Checked Locking mechanism with 
 * a volatile variable, preventing race conditions during instantiation.
 * ============================================================================
 */
public class DatabaseConnectionManager {

    private static final Logger LOGGER = Logger.getLogger(DatabaseConnectionManager.class.getName());

    // Volatile keyword ensures that changes to this variable are immediately visible 
    // to all threads, preventing memory write reordering issues.
    private static volatile DatabaseConnectionManager instance;

    private String databaseUri;
    private String databaseName;
    private boolean isConnected;

    // Private constructor to prevent direct instantiation from other classes.
    private DatabaseConnectionManager() {
        // Initialize default configuration
        this.databaseUri = "mongodb://localhost:27017/nuroxa";
        this.databaseName = "nuroxa";
        this.isConnected = false;
        LOGGER.info("DatabaseConnectionManager initialized (Singleton instance).");
    }

    /**
     * Public static method to retrieve the global unique instance.
     * Implements Double-Checked Locking to minimize synchronization overhead.
     *
     * @return The single instance of DatabaseConnectionManager.
     */
    public static DatabaseConnectionManager getInstance() {
        if (instance == null) { // First check (no locking for efficiency)
            synchronized (DatabaseConnectionManager.class) { // Synchronize block
                if (instance == null) { // Second check (thread-safe creation)
                    instance = new DatabaseConnectionManager();
                }
            }
        }
        return instance;
    }

    public synchronized String getDatabaseUri() {
        return databaseUri;
    }

    public synchronized void setDatabaseUri(String databaseUri) {
        this.databaseUri = databaseUri;
    }

    public synchronized String getDatabaseName() {
        return databaseName;
    }

    public synchronized void setDatabaseName(String databaseName) {
        this.databaseName = databaseName;
    }

    public synchronized boolean isConnected() {
        return isConnected;
    }

    public synchronized void setConnected(boolean connected) {
        this.isConnected = connected;
        LOGGER.info("Database connection status updated: " + (connected ? "CONNECTED" : "DISCONNECTED"));
    }

    /**
     * Simulates testing the connection health.
     */
    public synchronized boolean testConnection() {
        LOGGER.info("Testing database connection health to URI: " + databaseUri);
        // Under the hood, Spring Data MongoDB manages physical connections,
        // but this Singleton maintains global custom metadata and connection state.
        return isConnected;
    }
}
