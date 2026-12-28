
package com.globaltrade.backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;

@RestController
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5178"})
public class HealthController {

    @GetMapping("/api/health")
    public String healthCheck() {
        return "GLOBAL TRADE Backend is Running Successfully!";
    }
}
