package org.example.r2s_leadops.service;

import org.junit.jupiter.api.Test;

import java.util.Base64;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class IntegrationSecretCipherTest {
    private final IntegrationSecretCipher cipher =
            new IntegrationSecretCipher("0123456789abcdef0123456789abcdef");

    @Test
    void encryptsAndDecryptsSecretWithoutStoringPlainText() {
        String secret = "webhook-secret";
        String encrypted = cipher.encrypt(secret);

        assertNotEquals(secret, encrypted);
        assertEquals(secret, cipher.decrypt(encrypted));
    }

    @Test
    void rejectsTamperedCipherText() {
        byte[] bytes = Base64.getDecoder().decode(cipher.encrypt("secret"));
        bytes[bytes.length - 1] ^= 1;

        assertThrows(IllegalStateException.class,
                () -> cipher.decrypt(Base64.getEncoder().encodeToString(bytes)));
    }

    @Test
    void rejectsMissingEncryptionKey() {
        IntegrationSecretCipher withoutKey = new IntegrationSecretCipher("");

        assertThrows(IllegalStateException.class, () -> withoutKey.encrypt("secret"));
    }
}
