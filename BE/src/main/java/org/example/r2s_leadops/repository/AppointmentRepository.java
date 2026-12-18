package org.example.r2s_leadops.repository;

import org.example.r2s_leadops.entity.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface AppointmentRepository extends JpaRepository<Appointment, Integer> {
    Page<Appointment> findByOpportunity_Id(Integer opportunityId, Pageable pageable);
    Page<Appointment> findByAssignedUser_Id(Integer ownerId, Pageable pageable);
}
