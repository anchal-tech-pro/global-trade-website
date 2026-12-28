
package com.globaltrade.backend.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
            .cors(cors -> cors.configurationSource(
                corsConfigurationSource()))

            .csrf(csrf -> csrf.disable())

            .sessionManagement(session -> session
                .sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS))

            .authorizeHttpRequests(auth -> auth

                // Allow browser preflight requests.
                .requestMatchers(
                    HttpMethod.OPTIONS, "/**"
                ).permitAll()

                // Login and registration.
                .requestMatchers(
                    "/api/users/register",
                    "/api/users/login"
                ).permitAll()

                // Health check.
                .requestMatchers(
                    HttpMethod.GET, "/api/health"
                ).permitAll()

                // Anyone can view products.
                .requestMatchers(
                    HttpMethod.GET, "/api/products",
                    "/api/products/**"
                ).permitAll()

                // Only ADMIN can add products.
                .requestMatchers(
                    HttpMethod.POST, "/api/products",
                    "/api/products/**"
                ).hasRole("ADMIN")

                // Only ADMIN can update products.
                .requestMatchers(
                    HttpMethod.PUT, "/api/products",
                    "/api/products/**"
                ).hasRole("ADMIN")

                // Only ADMIN can delete products.
                .requestMatchers(
                    HttpMethod.DELETE, "/api/products",
                    "/api/products/**"
                ).hasRole("ADMIN")

                // Tracking APIs.
                .requestMatchers(
                    HttpMethod.POST, "/api/tracking/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    HttpMethod.GET, "/api/tracking/**"
                ).authenticated()

                // Customer and admin orders.
                .requestMatchers(
                    "/api/orders/**"
                ).authenticated()

                // Admin APIs.
                .requestMatchers(
                    "/api/admin/**"
                ).hasRole("ADMIN")

                // Customer dashboard.
                .requestMatchers(
                    "/api/dashboard/customer"
                ).hasRole("CUSTOMER")

                // Admin dashboard.
                .requestMatchers(
                    "/api/dashboard"
                ).hasRole("ADMIN")

                // Everything else requires authentication.
                .anyRequest().authenticated()
            );

        http.addFilterBefore(
            jwtAuthenticationFilter,
            UsernamePasswordAuthenticationFilter.class
        );

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration =
            new CorsConfiguration();

        configuration.setAllowedOrigins(List.of(
            "http://localhost:5173",
            "http://localhost:5174",
            "http://localhost:5175",
            "http://localhost:5176",
            "http://localhost:5177",
            "http://localhost:5178"
        ));

        configuration.setAllowedMethods(List.of(
            "GET",
            "POST",
            "PUT",
            "DELETE",
            "OPTIONS"
        ));

        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
            new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration(
            "/**", configuration);

        return source;
    }
}
