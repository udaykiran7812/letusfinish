package com.csms.ticket.entity;

import com.csms.common.entity.BaseEntity;
import com.csms.common.enums.TicketPriority;
import com.csms.common.enums.TicketStatus;
import com.csms.department.entity.Department;
import com.csms.issuecategory.entity.IssueCategory;
import com.csms.staff.entity.Staff;
import com.csms.user.entity.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "tickets")
@Getter
@Setter
@NoArgsConstructor
public class Ticket extends BaseEntity {

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TicketStatus status;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "priority_id")
    private com.csms.priority.entity.Priority priority;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id")
    private Department department;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "issue_category_id")
    private IssueCategory issueCategory;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_staff_id")
    private Staff assignedStaff;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "asset_id")
    private com.csms.asset.entity.Asset asset;

    @Column(name = "sla_response_deadline")
    private java.time.LocalDateTime slaResponseDeadline;

    @Column(name = "sla_resolution_deadline")
    private java.time.LocalDateTime slaResolutionDeadline;

    @Column(name = "responded_at")
    private java.time.LocalDateTime respondedAt;

    @Column(name = "resolved_at")
    private java.time.LocalDateTime resolvedAt;

    @Column(name = "sla_breached", nullable = false)
    private Boolean slaBreached = false;
}