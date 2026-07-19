package com.csms.role.service;

import com.csms.role.dto.request.CreateRoleRequest;
import com.csms.role.dto.response.RoleResponse;

import java.util.List;

public interface RoleService {

    RoleResponse createRole(CreateRoleRequest request);

    List<RoleResponse> getAllRoles();

    RoleResponse getRoleById(Long id);
}