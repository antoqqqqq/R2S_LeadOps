package org.example.r2s_leadops.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public class ApiNotImplementedException extends ResponseStatusException {
    public ApiNotImplementedException(String operation) {
        super(HttpStatus.NOT_IMPLEMENTED,
                operation + " chưa được triển khai; API chưa kết nối với database.");
    }
}
