package org.example.r2s_leadops.repository;

import org.example.r2s_leadops.entity.LeadOpportunity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface LeadOpportunityRepository extends JpaRepository<LeadOpportunity, Integer>, JpaSpecificationExecutor<LeadOpportunity> {
    java.util.Optional<LeadOpportunity> findByLead_Id(Integer leadId);
    boolean existsByLead_IdAndCourse_Id(Integer leadId, Integer courseId);
    boolean existsByLead_NormalizedPhoneAndCourse_Id(String normalizedPhone, Integer courseId);
}
