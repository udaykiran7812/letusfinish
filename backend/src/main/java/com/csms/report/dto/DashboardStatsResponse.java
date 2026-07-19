package com.csms.report.dto;

import lombok.Getter;
import lombok.Setter;
import java.util.Map;

@Getter
@Setter
public class DashboardStatsResponse {
    // Shared / Generic stats
    private long totalUsers;
    private long totalDepartments;
    private long totalTickets;
    private long pendingTickets;
    private long completedTickets;
    private long slaBreaches;
    private double averageResolutionTimeHours;

    // Charts / Lists
    private Map<String, Long> ticketsByStatus;
    private Map<String, Long> ticketsByPriority;
    private Map<String, Long> ticketsByDepartment;
    private Map<String, Long> staffWorkload; // Staff Name -> Ticket Count
    private Map<String, Double> departmentSlaBreachRates; // Dept Name -> Breach %
}
