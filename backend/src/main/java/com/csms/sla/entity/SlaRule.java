package com.csms.sla.entity;

import com.csms.common.entity.BaseEntity;
import com.csms.priority.entity.Priority;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "sla_rules")
@Getter
@Setter
@NoArgsConstructor
public class SlaRule extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "priority_id", nullable = false)
    private Priority priority;

    @Column(name = "user_role", nullable = false, length = 50)
    private String userRole; // e.g. "FACULTY", "STUDENT"

    @Column(name = "response_time_limit_minutes", nullable = false)
    private Integer responseTimeLimitMinutes;

    @Column(name = "resolution_time_limit_minutes", nullable = false)
    private Integer resolutionTimeLimitMinutes;
}
