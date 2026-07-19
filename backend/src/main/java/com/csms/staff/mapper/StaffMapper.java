package com.csms.staff.mapper;

import com.csms.staff.dto.request.CreateStaffRequest;
import com.csms.staff.dto.response.StaffResponse;
import com.csms.staff.entity.Staff;
import org.springframework.stereotype.Component;

@Component
public class StaffMapper {

    public Staff toEntity(CreateStaffRequest request) {

        Staff staff = new Staff();

        staff.setName(request.getName());
        staff.setEmail(request.getEmail());
        staff.setPhone(request.getPhone());

        return staff;
    }

    public StaffResponse toResponse(Staff staff) {

        StaffResponse response = new StaffResponse();

        response.setId(staff.getId());
        response.setName(staff.getName());
        response.setEmail(staff.getEmail());
        response.setPhone(staff.getPhone());

        response.setDepartmentId(staff.getDepartment().getId());
        response.setDepartmentName(staff.getDepartment().getName());

        return response;
    }
}