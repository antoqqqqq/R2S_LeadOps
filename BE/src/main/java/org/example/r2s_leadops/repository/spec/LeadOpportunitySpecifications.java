package org.example.r2s_leadops.repository.spec;

import org.example.r2s_leadops.constant.enumarate.LeadSourceEnum;
import org.example.r2s_leadops.constant.enumarate.LeadStage;
import org.example.r2s_leadops.entity.LeadOpportunity;
import org.example.r2s_leadops.constant.enumarate.LeadStage;
import org.springframework.data.jpa.domain.Specification;

import java.time.Instant;

public final class LeadOpportunitySpecifications {

    private LeadOpportunitySpecifications() {
    }

    public static Specification<LeadOpportunity> hasOwner(Long ownerId) {
        return (root, query, cb) -> ownerId == null
                ? null
                : cb.equal(root.get("assignedUser").get("id"), ownerId);
    }

    public static Specification<LeadOpportunity> ownerInOrganization(Integer organizationId) {
        return (root, query, cb) -> organizationId == null
                ? cb.disjunction()
                : cb.equal(root.get("assignedUser").get("organization").get("id"), organizationId);
    }

    public static Specification<LeadOpportunity> createdBetween(Instant from, Instant to) {
        return (root, query, cb) -> {
            if (from != null && to != null) return cb.between(root.get("createdAt"), from, to);
            if (from != null) return cb.greaterThanOrEqualTo(root.get("createdAt"), from);
            if (to != null) return cb.lessThanOrEqualTo(root.get("createdAt"), to);
            return null;
        };
    }

    public static Specification<LeadOpportunity> followUpBetween(Instant from, Instant to) {
        return (root, query, cb) -> {
            if (from != null && to != null) return cb.between(root.get("nextActionAt"), from, to);
            if (from != null) return cb.greaterThanOrEqualTo(root.get("nextActionAt"), from);
            if (to != null) return cb.lessThanOrEqualTo(root.get("nextActionAt"), to);
            return null;
        };
    }

    public static Specification<LeadOpportunity> hasClosedState(Boolean closed) {
        return (root, query, cb) -> {
            if (closed == null) return null;
            var stage = root.get("status").get("code");
            return closed
                    ? stage.in(LeadStage.WON, LeadStage.LOST)
                    : cb.not(stage.in(LeadStage.WON, LeadStage.LOST));
        };
    }

    public static Specification<LeadOpportunity> hasStage(LeadStage stage) {
        return (root, query, cb) -> stage == null
                ? null
                : cb.equal(root.get("status").get("code"), stage);
    }

    public static Specification<LeadOpportunity> hasSource(LeadSourceEnum source) {
        return (root, query, cb) -> source == null
                ? null
                : cb.equal(root.get("source").get("code"), source);
    }

    public static Specification<LeadOpportunity> searchByPerson(String search) {
        return (root, query, cb) -> {
            if (search == null || search.isBlank()) {
                return null;
            }
            var lead = root.join("lead");
            String pattern = "%" + search.trim().toLowerCase() + "%";
            return cb.or(
                    cb.like(cb.lower(lead.get("fullName")), pattern),
                    cb.like(cb.lower(lead.get("phone")), pattern),
                    cb.like(cb.lower(lead.get("email")), pattern)
            );
        };
    }
}
