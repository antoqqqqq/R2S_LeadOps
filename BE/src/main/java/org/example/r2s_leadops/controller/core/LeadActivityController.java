package org.example.r2s_leadops.controller.core;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/leads")
@RequiredArgsConstructor
public class LeadActivityController {
    @GetMapping("/{userId}/activities")
    public String getLeadActivity(@PathVariable String userId) {
        // Implementation for fetching lead activity
        return "Lead activity for user: " + userId;
    }

    @PostMapping("/{userId}/activities")
    public String createLeadActivity(@PathVariable String userId, @RequestBody String activity) {
        // Implementation for creating a new lead activity
        return "Created activity for user: " + userId + " with activity: " + activity;
    }
}
