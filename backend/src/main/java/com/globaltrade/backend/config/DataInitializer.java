
package com.globaltrade.backend.config;

import com.globaltrade.backend.entity.Product;
import com.globaltrade.backend.repository.ProductRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initializeProducts(ProductRepository productRepository) {

        return args -> {

            addProduct(productRepository,
                    "Premium Cotton",
                    "Textiles",
                    "Premium quality Indian cotton fabric",
                    "850.00",
                    100);

            addProduct(productRepository,
                    "Coffee Beans",
                    "Food Products",
                    "Premium quality roasted coffee beans",
                    "650.00",
                    150);

            addProduct(productRepository,
                    "Basmati Rice",
                    "Agriculture",
                    "Premium long grain Indian basmati rice",
                    "1200.00",
                    200);

            addProduct(productRepository,
                    "Tea Leaves",
                    "Food Products",
                    "Fresh premium Indian tea leaves",
                    "550.00",
                    120);

            addProduct(productRepository,
                    "Handmade Carpets",
                    "Handicrafts",
                    "Traditional handmade Indian carpets",
                    "2500.00",
                    50);

            addProduct(productRepository,
                    "Leather Bags",
                    "Fashion",
                    "Premium handcrafted leather bags",
                    "1800.00",
                    75);

            addProduct(productRepository,
                    "Natural Honey",
                    "Food Products",
                    "Pure natural Indian honey",
                    "400.00",
                    100);

            System.out.println("Sample products initialization completed.");
        };
    }

    private void addProduct(
            ProductRepository repository,
            String name,
            String category,
            String description,
            String price,
            int quantity) {

        if (repository.existsByNameIgnoreCase(name)) {
            System.out.println("Already exists: " + name);
            return;
        }

        Product product = new Product();

        product.setName(name);
        product.setCategory(category);
        product.setDescription(description);
        product.setPrice(new BigDecimal(price));
        product.setQuantity(quantity);
        product.setOriginCountry("India");

        repository.save(product);

        System.out.println("Added product: " + name);
    }
}
