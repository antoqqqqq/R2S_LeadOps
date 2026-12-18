package org.example.r2s_leadops.service.imp;

import java.util.Locale;

import jakarta.validation.Valid;
import org.example.r2s_leadops.DTO.request.ChangePasswordRequest;
import org.example.r2s_leadops.DTO.request.ForgotPasswordRequest;
import org.example.r2s_leadops.DTO.request.RefreshTokenRequest;
import org.example.r2s_leadops.DTO.request.ResetPasswordRequest;
import org.example.r2s_leadops.constant.enumarate.UserRole;
import org.example.r2s_leadops.DTO.response.UserResponse;
import org.example.r2s_leadops.constant.enumarate.UserStatus;
import org.example.r2s_leadops.mapper.UserMapper;
import org.example.r2s_leadops.DTO.response.AuthResponse;
import org.example.r2s_leadops.DTO.request.LoginRequest;
import org.example.r2s_leadops.DTO.request.RegisterRequest;
import org.example.r2s_leadops.entity.Role;
import org.example.r2s_leadops.entity.User;
import org.example.r2s_leadops.entity.RefreshToken;
import org.example.r2s_leadops.entity.PasswordResetToken;
import org.example.r2s_leadops.repository.RefreshTokenRepository;
import org.example.r2s_leadops.repository.PasswordResetTokenRepository;
import org.example.r2s_leadops.repository.RoleRepository;
import org.example.r2s_leadops.repository.UserRepository;
import org.example.r2s_leadops.service.JwtRevocationService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.scheduling.annotation.Scheduled;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.HexFormat;
@Service
public class AuthServiceImp {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtServiceImp jwtService;
    private final JwtRevocationService jwtRevocationService;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final JavaMailSender mailSender;
    private final String mailFrom;
    private final String passwordResetBaseUrl;

    public AuthServiceImp(
            UserRepository userRepository,
            RoleRepository roleRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtServiceImp jwtService,
            JwtRevocationService jwtRevocationService,
            RefreshTokenRepository refreshTokenRepository,
            PasswordResetTokenRepository passwordResetTokenRepository,
            JavaMailSender mailSender,
            @Value("${app.mail.from:no-reply@r2s.local}") String mailFrom,
            @Value("${app.password-reset.base-url:http://localhost:8081/reset-password}") String passwordResetBaseUrl) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.jwtRevocationService = jwtRevocationService;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.mailSender = mailSender;
        this.mailFrom = mailFrom;
        this.passwordResetBaseUrl = passwordResetBaseUrl;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already exists");
        }

        Role defaultRole = roleRepository.findByCode(UserRole.STAFF)
                .orElseGet(() -> {
                    Role role = new Role();
                    role.setCode(UserRole.STAFF);
                    role.setDescription("Nhân viên tư vấn (Sales/Marketing)");
                    return roleRepository.save(role);
                });

        User user = new User();
        user.setFullName(request.getFullName());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(defaultRole);
        user.setStatus(UserStatus.ACTIVE);

        User savedUser = userRepository.save(user);
        String token = jwtService.generateAccessToken(savedUser);
        return new AuthResponse(token, "Bearer", issueRefreshToken(savedUser));
    }

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail().trim().toLowerCase(Locale.ROOT),
                        request.getPassword()));

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        String token = jwtService.generateAccessToken(user);
        return new AuthResponse(token, "Bearer", issueRefreshToken(user));
    }

    public void logout(String authorization) {
        if (authorization == null || !authorization.startsWith("Bearer ")) {
            throw new IllegalArgumentException("Authorization bearer token is required");
        }
        String accessToken = authorization.substring(7).trim();
        jwtRevocationService.revoke(accessToken);
        Integer userId = jwtService.extractUserId(jwtService.parseAndValidate(accessToken));
        revokeRefreshTokens(userId);
    }

    @Transactional
    public void changePassword(String username, @Valid ChangePasswordRequest request) {
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (!passwordEncoder.matches(request.getOldPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Old password is incorrect");
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        revokeRefreshTokens(user.getId());
    }

    @Transactional
    public void forgotPassword(@Valid ForgotPasswordRequest request) {
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) return;

        passwordResetTokenRepository.deleteByUser_IdAndUsedAtIsNull(user.getId());
        String token = jwtService.generateOpaqueToken();
        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.setUser(user);
        resetToken.setTokenHash(hashToken(token));
        resetToken.setExpiresAt(Instant.now().plus(30, ChronoUnit.MINUTES));
        passwordResetTokenRepository.save(resetToken);

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(mailFrom);
        message.setTo(user.getEmail());
        message.setSubject("Reset your R2S LeadOps password");
        message.setText("Use this one-time link within 30 minutes:\n"
                + passwordResetBaseUrl + "?token=" + java.net.URLEncoder.encode(token, StandardCharsets.UTF_8));
        try {
            mailSender.send(message);
        } catch (MailException exception) {
            throw new IllegalStateException("Unable to send password reset email", exception);
        }
    }

    @Transactional
    public void resetPassword(@Valid ResetPasswordRequest request) {
        PasswordResetToken resetToken = passwordResetTokenRepository
                .findActiveByTokenHashForUpdate(hashToken(request.token()))
                .filter(token -> token.getExpiresAt().isAfter(Instant.now()))
                .orElseThrow(() -> new IllegalArgumentException("Password reset token is invalid or expired"));
        User user = resetToken.getUser();
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
        resetToken.setUsedAt(Instant.now());
        passwordResetTokenRepository.save(resetToken);
        revokeRefreshTokens(user.getId());
    }

    @Transactional
    public AuthResponse refreshToken(@Valid RefreshTokenRequest request) {
        RefreshToken oldToken = refreshTokenRepository.findActiveByTokenHashForUpdate(
                        hashToken(request.refreshToken()))
                .filter(token -> token.getExpiresAt().isAfter(Instant.now()))
                .orElseThrow(() -> new IllegalArgumentException("Refresh token is invalid or expired"));
        User user = oldToken.getUser();
        if (!user.isEnabled()) {
            throw new IllegalArgumentException("User account is inactive");
        }
        oldToken.setRevokedAt(Instant.now());
        refreshTokenRepository.save(oldToken);
        return new AuthResponse(jwtService.generateAccessToken(user), "Bearer", issueRefreshToken(user));
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(String username) {
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return UserMapper.toResponse(user);
    }

    private String issueRefreshToken(User user) {
        String rawToken = jwtService.generateOpaqueToken();
        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setUser(user);
        refreshToken.setTokenHash(hashToken(rawToken));
        refreshToken.setExpiresAt(Instant.now().plus(jwtService.getRefreshTokenTtlDays(), ChronoUnit.DAYS));
        refreshTokenRepository.save(refreshToken);
        return rawToken;
    }

    private void revokeRefreshTokens(Integer userId) {
        Instant now = Instant.now();
        var activeTokens = refreshTokenRepository.findByUser_IdAndRevokedAtIsNull(userId);
        activeTokens.forEach(token -> token.setRevokedAt(now));
        refreshTokenRepository.saveAll(activeTokens);
    }

    private String hashToken(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is not available", exception);
        }
    }

    @Scheduled(fixedDelay = 3600000)
    @Transactional
    public void cleanupExpiredTokens() {
        Instant now = Instant.now();
        refreshTokenRepository.deleteByExpiresAtBefore(now);
        passwordResetTokenRepository.deleteByExpiresAtBefore(now);
    }
}
