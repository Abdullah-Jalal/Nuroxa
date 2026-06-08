package com.nuroxa.watchstore;

import com.nuroxa.watchstore.config.DatabaseConnectionManager;
import com.nuroxa.watchstore.model.Watch;
import com.nuroxa.watchstore.model.WatchType;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class WatchStoreApplicationTests {

    @Test
    void testSingletonDatabaseConnectionManager() {
        // Retrieve instances in different variables
        DatabaseConnectionManager instance1 = DatabaseConnectionManager.getInstance();
        DatabaseConnectionManager instance2 = DatabaseConnectionManager.getInstance();

        // Verify that they point to the exact same instance in memory
        assertNotNull(instance1, "Instance 1 should not be null");
        assertNotNull(instance2, "Instance 2 should not be null");
        assertSame(instance1, instance2, "Both instances must reference the exact same memory address (Singleton)");
    }

    @Test
    void testWatchBuilderPattern() {
        // Construct a watch using the fluent builder pattern (GoF #6)
        Watch watch = new Watch.WatchBuilder()
                .sku("NUX-SMART-001")
                .name("Nuroxa Chrono X")
                .brand("Nuroxa")
                .type(WatchType.SMART)
                .price(299.99)
                .stockQuantity(50)
                .strap("Titanium Link")
                .dial("OLED Smart Face")
                .crystal("Sapphire Glass")
                .imageUrl("https://example.com/watches/chrono-x.jpg")
                .build();

        // Assert that the watch is created with correct properties
        assertNotNull(watch, "Built watch should not be null");
        assertEquals("NUX-SMART-001", watch.getSku());
        assertEquals("Nuroxa Chrono X", watch.getName());
        assertEquals("Nuroxa", watch.getBrand());
        assertEquals(WatchType.SMART, watch.getType());
        assertEquals(299.99, watch.getPrice());
        assertEquals(50, watch.getStockQuantity());
        
        // Assert that specifications sub-object was built correctly
        assertNotNull(watch.getSpecifications(), "Specifications sub-object should not be null");
        assertEquals("Titanium Link", watch.getSpecifications().getStrap());
        assertEquals("OLED Smart Face", watch.getSpecifications().getDial());
        assertEquals("Sapphire Glass", watch.getSpecifications().getCrystal());
        assertEquals("https://example.com/watches/chrono-x.jpg", watch.getImageUrl());
    }
}
