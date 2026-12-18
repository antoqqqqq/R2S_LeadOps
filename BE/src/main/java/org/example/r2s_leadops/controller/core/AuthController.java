package org.example.r2s_leadops.controller.core;

import jakarta.validation.Valid;
import org.example.r2s_leadops.DTO.ApiResponse;
import org.example.r2s_leadops.DTO.request.ChangePasswordRequest;
import org.example.r2s_leadops.DTO.request.ForgotPasswordRequest;
import org.example.r2s_leadops.DTO.request.RefreshTokenRequest;
import org.example.r2s_leadops.DTO.request.ResetPasswordRequest;
import org.example.r2s_leadops.DTO.response.AuthResponse;
import org.example.r2s_leadops.DTO.response.UserResponse;
import org.example.r2s_leadops.DTO.request.LoginRequest;
import org.example.r2s_leadops.DTO.request.RegisterRequest;
import org.example.r2s_leadops.service.imp.AuthServiceImp;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthServiceImp authService;

    public AuthController(AuthServiceImp authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(
                ResponseUtil.success(
                        "Registration successful",
                        authService.register(request)
                )
        );
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
            @Valid @RequestBody LoginRequest request) {

        return ResponseEntity.ok(
                ResponseUtil.success(
                        "Login successful",
                        authService.login(request)
                )
        );
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(
            @RequestHeader("Authorization") String authorization) {
        authService.logout(authorization);

        return ResponseEntity.ok(
                ResponseUtil.success(
                        "Logout successful",
                        null
                )
        );
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> me(
            Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication.getPrincipal() == null
                || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        String email = authentication.getPrincipal() instanceof UserDetails userDetails
                ? userDetails.getUsername()
                : authentication.getName();

        return ResponseEntity.ok(
                ResponseUtil.success(
                        "User information retrieved successfully",
                        authService.getCurrentUser(email)
                )
        );
    }
    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse<Void>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {

        authService.forgotPassword(request);

        return ResponseEntity.ok(
                ResponseUtil.success(
                        "Password reset link has been sent",
                        null
                )
        );
    }

    @PostMapping("/reset-password")
    public void resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request);
    }

    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<AuthResponse>> refreshToken(
            @Valid @RequestBody RefreshTokenRequest request) {
        return ResponseEntity.ok(ResponseUtil.success(
                "Access token refreshed successfully",
                authService.refreshToken(request)));
    }

    @PostMapping("/change-password")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @Valid @RequestBody ChangePasswordRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        authService.changePassword(userDetails.getUsername(), request);
        return ResponseEntity.ok(
                ResponseUtil.success("Password changed successfully", null)
        );
    }
}
