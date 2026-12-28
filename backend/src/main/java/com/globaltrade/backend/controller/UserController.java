package com.globaltrade.backend.controller;

import com.globaltrade.backend.dto.RegisterRequest;
import com.globaltrade.backend.dto.RegisterResponse;
import com.globaltrade.backend.dto.LoginRequest;
import com.globaltrade.backend.dto.LoginResponse;
import com.globaltrade.backend.entity.User;
import com.globaltrade.backend.service.UserService;
import com.globaltrade.backend.security.JwtService;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "http://localhost:5176",
    "http://localhost:5177",
    "http://localhost:5178"
})
public class UserController {

    private final UserService userService;
    private final JwtService jwtService;

    public UserController(
            UserService userService,
            JwtService jwtService
    ) {
        this.userService = userService;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public ResponseEntity<RegisterResponse> register(
            @Valid @RequestBody RegisterRequest request
    ) {
        User user = userService.registerUser(request);

        RegisterResponse response = new RegisterResponse(
            user.getId(),
            user.getName(),
            user.getEmail(),
            "Registration successful!"
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request
    ) {
        User user = userService.loginUser(request);

        String token = jwtService.generateToken(
                user.getEmail(),
                user.getRole()
        );

        LoginResponse response = new LoginResponse(
            user.getId(),
            user.getName(),
            user.getEmail(),
            user.getRole(),
            "Login successful!",
            token
        );

        return ResponseEntity.ok(response);
    }
}