package com.csms.report.service.impl;

import com.csms.common.enums.TicketStatus;
import com.csms.common.response.ApiResponse;
import com.csms.department.repository.DepartmentRepository;
import com.csms.report.dto.DashboardStatsResponse;
import com.csms.report.service.ReportService;
import com.csms.ticket.entity.Ticket;
import com.csms.ticket.repository.TicketRepository;
import com.csms.user.entity.User;
import com.csms.user.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReportServiceImpl implements ReportService {

    private final UserRepository userRepository;
    private final TicketRepository ticketRepository;
    private final DepartmentRepository departmentRepository;

    @Override
    public ApiResponse<DashboardStatsResponse> getDashboardStats(String userEmail) {
        User currentUser = userRepository.findByEmailWithRole(userEmail)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + userEmail));

        String role = currentUser.getRole().getName();
        List<Ticket> ticketList;

        if ("SUPER_ADMIN".equalsIgnoreCase(role) || "ADMIN".equalsIgnoreCase(role)) {
            ticketList = ticketRepository.findByActiveTrue();
        } else if ("DEPARTMENT_ADMIN".equalsIgnoreCase(role)) {
            if (currentUser.getDepartment() != null) {
                ticketList = ticketRepository.findByDepartmentIdAndActiveTrue(currentUser.getDepartment().getId());
            } else {
                ticketList = Collections.emptyList();
            }
        } else if ("STAFF".equalsIgnoreCase(role)) {
            ticketList = ticketRepository.findByAssignedStaff_User_EmailAndActiveTrue(userEmail);
        } else {
            // FACULTY or STUDENT
            ticketList = ticketRepository.findByUser_EmailAndActiveTrue(userEmail);
        }

        DashboardStatsResponse stats = new DashboardStatsResponse();
        stats.setTotalTickets(ticketList.size());

        long pending = ticketList.stream()
                .filter(t -> t.getStatus() != TicketStatus.RESOLVED && t.getStatus() != TicketStatus.CLOSED)
                .count();
        stats.setPendingTickets(pending);

        long completed = ticketList.stream()
                .filter(t -> t.getStatus() == TicketStatus.RESOLVED || t.getStatus() == TicketStatus.CLOSED)
                .count();
        stats.setCompletedTickets(completed);

        long breaches = ticketList.stream()
                .filter(t -> t.getSlaBreached() != null && t.getSlaBreached())
                .count();
        stats.setSlaBreaches(breaches);

        // Average Resolution Time Calculation
        List<Ticket> resolvedTickets = ticketList.stream()
                .filter(t -> (t.getStatus() == TicketStatus.RESOLVED || t.getStatus() == TicketStatus.CLOSED) && t.getResolvedAt() != null)
                .toList();

        if (!resolvedTickets.isEmpty()) {
            long totalMinutes = resolvedTickets.stream()
                    .mapToLong(t -> Duration.between(t.getCreatedAt(), t.getResolvedAt()).toMinutes())
                    .sum();
            double avgHours = (double) totalMinutes / (resolvedTickets.size() * 60.0);
            // Round to 2 decimal places
            stats.setAverageResolutionTimeHours(Math.round(avgHours * 100.0) / 100.0);
        } else {
            stats.setAverageResolutionTimeHours(0.0);
        }

        // Status Distribution
        Map<String, Long> statusMap = ticketList.stream()
                .collect(Collectors.groupingBy(t -> t.getStatus().name(), Collectors.counting()));
        stats.setTicketsByStatus(statusMap);

        // Priority Distribution
        Map<String, Long> priorityMap = ticketList.stream()
                .filter(t -> t.getPriority() != null)
                .collect(Collectors.groupingBy(t -> t.getPriority().getName(), Collectors.counting()));
        stats.setTicketsByPriority(priorityMap);

        // Department Distribution
        Map<String, Long> deptMap = ticketList.stream()
                .filter(t -> t.getDepartment() != null)
                .collect(Collectors.groupingBy(t -> t.getDepartment().getName(), Collectors.counting()));
        stats.setTicketsByDepartment(deptMap);

        // Staff Workload (assigned per staff)
        Map<String, Long> workload = ticketList.stream()
                .filter(t -> t.getAssignedStaff() != null)
                .collect(Collectors.groupingBy(t -> t.getAssignedStaff().getName(), Collectors.counting()));
        stats.setStaffWorkload(workload);

        // Global stats for system administrators
        if ("SUPER_ADMIN".equalsIgnoreCase(role) || "ADMIN".equalsIgnoreCase(role)) {
            stats.setTotalUsers(userRepository.count());
            stats.setTotalDepartments(departmentRepository.count());

            // SLA breach rates per department
            Map<String, Double> breachRates = new HashMap<>();
            Map<String, List<Ticket>> deptTickets = ticketList.stream()
                    .filter(t -> t.getDepartment() != null)
                    .collect(Collectors.groupingBy(t -> t.getDepartment().getName()));

            deptTickets.forEach((dept, list) -> {
                long deptBreaches = list.stream().filter(t -> t.getSlaBreached() != null && t.getSlaBreached()).count();
                double rate = (double) deptBreaches / list.size() * 100.0;
                breachRates.put(dept, Math.round(rate * 100.0) / 100.0);
            });
            stats.setDepartmentSlaBreachRates(breachRates);
        }

        return ApiResponse.success("Dashboard statistics fetched successfully", stats);
    }
}
