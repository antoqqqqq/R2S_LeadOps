package org.example.r2s_leadops.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.example.r2s_leadops.constant.enumarate.LeadStage;
import org.hibernate.annotations.ColumnDefault;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Getter
@Setter
@Entity
@Table(name = "lead_score_rules")
public class LeadScoreRule {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "rule_code", nullable = false, unique = true, length = 50)
    private String ruleCode;

    @Column(name = "description", nullable = false, length = 200)
    private String description;

    @Column(name = "score_change", nullable = false)
    private Integer scoreChange;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(name = "fixed_stage", columnDefinition = "lead_stage")
    private LeadStage fixedStage;

    @Column(name = "active", nullable = false)
    @ColumnDefault("true")
    private Boolean active = true;
}
