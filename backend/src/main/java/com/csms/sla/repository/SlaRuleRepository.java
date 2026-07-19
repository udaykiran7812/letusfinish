package com.csms.sla.repository;

import com.csms.sla.entity.SlaRule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SlaRuleRepository extends JpaRepository<SlaRule, Long> {

    Optional<SlaRule> findByPriorityNameAndUserRoleAndActiveTrue(String priorityName, String userRole);

    List<SlaRule> findByActiveTrue();
}
