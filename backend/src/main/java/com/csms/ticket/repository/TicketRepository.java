package com.csms.ticket.repository;

import com.csms.ticket.entity.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import com.csms.common.enums.TicketStatus;

public interface TicketRepository extends JpaRepository<Ticket, Long> {

    List<Ticket> findByActiveTrue();

    List<Ticket> findByDepartmentIdAndActiveTrue(Long departmentId);

    List<Ticket> findByAssignedStaff_User_EmailAndActiveTrue(String email);

    List<Ticket> findByUser_EmailAndActiveTrue(String email);

    List<Ticket> findByActiveTrueAndStatusNotIn(java.util.List<TicketStatus> statuses);
}