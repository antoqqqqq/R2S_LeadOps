package org.example.r2s_leadops.repository;

import org.example.r2s_leadops.entity.LeadActivity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface LeadActivityRepository extends JpaRepository<LeadActivity, Integer> {
    Page<LeadActivity> findByOpportunity_Id(Integer opportunityId, Pageable pageable);
    Page<LeadActivity> findByAppointment_Id(Integer appointmentId, Pageable pageable);
    long countByOpportunity_Id(Integer opportunityId);
}
