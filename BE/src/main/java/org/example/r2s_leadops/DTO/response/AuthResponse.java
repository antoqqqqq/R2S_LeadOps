package org.example.r2s_leadops.DTO.response;

import lombok.Data;

@Data
public class AuthResponse {
    private String token;
    private String tokenType = "Bearer";
    private String refreshToken;

    public AuthResponse(String token, String tokenType) {
        this.token = token;
        this.tokenType = tokenType;
    }

    public AuthResponse(String token, String tokenType, String refreshToken) {
        this.token = token;
        this.tokenType = tokenType;
        this.refreshToken = refreshToken;
    }
}
