package org.example.r2s_leadops.service;

import org.example.r2s_leadops.DTO.request.UpdateLeadScoreRulesRequest;
import org.example.r2s_leadops.entity.LeadScoreRule;
import org.example.r2s_leadops.repository.LeadScoreRuleRepository;
import org.example.r2s_leadops.service.imp.LeadScoringServiceImp;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class LeadScoringServiceImpTest {
    @Mock
    private LeadScoreRuleRepository repository;

    @InjectMocks
    private LeadScoringServiceImp service;

    @Test
    void updatesExistingRuleValuesAndReturnsSavedRules() {
        LeadScoreRule stored = new LeadScoreRule();
        stored.setId(3);
        stored.setRuleCode("ACTIVITY_CONTACTED");
        stored.setDescription("Contacted");
        when(repository.findAllById(Set.of(3))).thenReturn(List.of(stored));
        when(repository.saveAll(List.of(stored))).thenReturn(List.of(stored));
        var request = new UpdateLeadScoreRulesRequest(List.of(
                new UpdateLeadScoreRulesRequest.Rule(3, "ACTIVITY_CONTACTED", 12, null)));

        var response = service.updateRules(request);

        assertEquals(12, stored.getScoreChange());
        assertEquals("ACTIVITY_CONTACTED", response.get(0).getRuleCode());
        verify(repository).saveAll(List.of(stored));
    }

    @Test
    void rejectsRepeatedRuleIdsBeforeSaving() {
        var rule = new UpdateLeadScoreRulesRequest.Rule(3, "SAME", 10, null);
        var request = new UpdateLeadScoreRulesRequest(List.of(rule, rule));

        assertThrows(IllegalArgumentException.class, () -> service.updateRules(request));
        verify(repository, never()).saveAll(org.mockito.ArgumentMatchers.anyList());
    }
}
