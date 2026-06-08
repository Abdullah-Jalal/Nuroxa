package com.nuroxa.watchstore.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/**
 * MongoDB Document representation for the "watches" collection.
 * Includes a nested Specifications class and a fluent WatchBuilder inner class (Builder Pattern).
 */
@Document(collection = "watches")
public class Watch {

    @Id
    private String id;

    @Indexed(unique = true)
    @NotBlank(message = "SKU is required")
    private String sku;

    @NotBlank(message = "Name is required")
    private String name;

    @NotBlank(message = "Brand is required")
    private String brand;

    @NotNull(message = "Watch type is required")
    private WatchType type;

    @NotNull(message = "Price is required")
    @DecimalMin(value = "0.0", inclusive = false, message = "Price must be greater than zero")
    private Double price;

    @NotNull(message = "Stock quantity is required")
    @Min(value = 0, message = "Stock cannot be negative")
    private Integer stockQuantity;

    private Specifications specifications;

    @NotBlank(message = "Image URL is required")
    private String imageUrl;

    private String packagingType;

    // Default Constructor
    public Watch() {
        this.specifications = new Specifications();
    }

    // Constructor with all fields
    public Watch(String sku, String name, String brand, WatchType type, Double price, Integer stockQuantity, Specifications specifications, String imageUrl) {
        this.sku = sku;
        this.name = name;
        this.brand = brand;
        this.type = type;
        this.price = price;
        this.stockQuantity = stockQuantity;
        this.specifications = specifications != null ? specifications : new Specifications();
        this.imageUrl = imageUrl;
    }

    public Watch(String sku, String name, String brand, WatchType type, Double price, Integer stockQuantity, Specifications specifications, String imageUrl, String packagingType) {
        this(sku, name, brand, type, price, stockQuantity, specifications, imageUrl);
        this.packagingType = packagingType;
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getSku() {
        return sku;
    }

    public void setSku(String sku) {
        this.sku = sku;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getBrand() {
        return brand;
    }

    public void setBrand(String brand) {
        this.brand = brand;
    }

    public WatchType getType() {
        return type;
    }

    public void setType(WatchType type) {
        this.type = type;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public Integer getStockQuantity() {
        return stockQuantity;
    }

    public void setStockQuantity(Integer stockQuantity) {
        this.stockQuantity = stockQuantity;
    }

    public Specifications getSpecifications() {
        return specifications;
    }

    public void setSpecifications(Specifications specifications) {
        this.specifications = specifications;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public String getPackagingType() {
        return packagingType;
    }

    public void setPackagingType(String packagingType) {
        this.packagingType = packagingType;
    }

    public Box getPackagingBox() {
        if ("PREMIUM".equalsIgnoreCase(this.packagingType)) {
            return new StandardBox("Mahogany");
        }
        return NullBox.getInstance();
    }

    public String getPackagingDetails() {
        return getPackagingBox().getPackagingDetails();
    }

    public double getPackagingCost() {
        return getPackagingBox().getBoxCost();
    }

    public String getSubclassType() {
        return this.getClass().getSimpleName();
    }

    public String getSlug() {
        if (this.name == null) return null;
        String s = this.name.toLowerCase().replaceAll("[^a-z0-9]+", "-");
        if (s.endsWith("-")) {
            s = s.substring(0, s.length() - 1);
        }
        if (s.startsWith("-")) {
            s = s.substring(1);
        }
        return s;
    }

    public String getDescription() {
        return "A premium " + (type != null ? type.toString().toLowerCase() : "luxury") + 
               " timepiece featuring a " + (specifications != null && specifications.getStrap() != null ? specifications.getStrap() : "standard strap") + 
               ", " + (specifications != null && specifications.getDial() != null ? specifications.getDial() : "classic") + 
               " dial, and " + (specifications != null && specifications.getCrystal() != null ? specifications.getCrystal() : "protective glass") + ".";
    }

    // ========================================================================
    // NESTED CLASS: Specifications
    // ========================================================================
    public static class Specifications {
        private String strap;
        private String dial;
        private String crystal;

        public Specifications() {
            this.strap = "Standard Leather";
            this.dial = "Classic White";
            this.crystal = "Mineral Glass";
        }

        public Specifications(String strap, String dial, String crystal) {
            this.strap = strap;
            this.dial = dial;
            this.crystal = crystal;
        }

        public String getStrap() {
            return strap;
        }

        public void setStrap(String strap) {
            this.strap = strap;
        }

        public String getDial() {
            return dial;
        }

        public void setDial(String dial) {
            this.dial = dial;
        }

        public String getCrystal() {
            return crystal;
        }

        public void setCrystal(String crystal) {
            this.crystal = crystal;
        }

        @Override
        public String toString() {
            return "Specs[Strap=" + strap + ", Dial=" + dial + ", Crystal=" + crystal + "]";
        }
    }

    // ========================================================================
    // DESIGN PATTERN: BUILDER PATTERN (Creational GoF Pattern)
    // ========================================================================
    /**
     * Inner static class implementing the Builder Pattern for Watch instantiation.
     * This provides a fluent API to build customizable Watch objects step-by-step.
     */
    public static class WatchBuilder {
        private String sku;
        private String name;
        private String brand;
        private WatchType type;
        private Double price;
        private Integer stockQuantity;
        private String strap;
        private String dial;
        private String crystal;
        private String imageUrl;
        private String packagingType;

        public WatchBuilder() {
        }

        public WatchBuilder sku(String sku) {
            this.sku = sku;
            return this;
        }

        public WatchBuilder name(String name) {
            this.name = name;
            return this;
        }

        public WatchBuilder brand(String brand) {
            this.brand = brand;
            return this;
        }

        public WatchBuilder type(WatchType type) {
            this.type = type;
            return this;
        }

        public WatchBuilder price(Double price) {
            this.price = price;
            return this;
        }

        public WatchBuilder stockQuantity(Integer stockQuantity) {
            this.stockQuantity = stockQuantity;
            return this;
        }

        public WatchBuilder strap(String strap) {
            this.strap = strap;
            return this;
        }

        public WatchBuilder dial(String dial) {
            this.dial = dial;
            return this;
        }

        public WatchBuilder crystal(String crystal) {
            this.crystal = crystal;
            return this;
        }

        public WatchBuilder imageUrl(String imageUrl) {
            this.imageUrl = imageUrl;
            return this;
        }

        public WatchBuilder packagingType(String packagingType) {
            this.packagingType = packagingType;
            return this;
        }

        /**
         * Builds and returns the fully initialized Watch instance.
         *
         * @return A new Watch instance.
         */
        public Watch build() {
            Specifications specs = new Specifications(this.strap, this.dial, this.crystal);
            Watch watch = new Watch(
                this.sku,
                this.name,
                this.brand,
                this.type,
                this.price,
                this.stockQuantity,
                specs,
                this.imageUrl
            );
            watch.setPackagingType(this.packagingType);
            return watch;
        }
    }
}
