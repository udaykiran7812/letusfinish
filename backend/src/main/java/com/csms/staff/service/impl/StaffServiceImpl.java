package com.csms.staff.service.impl;

import com.csms.common.response.ApiResponse;
import com.csms.department.entity.Department;
import com.csms.department.repository.DepartmentRepository;
import com.csms.staff.dto.request.CreateStaffRequest;
import com.csms.staff.dto.response.StaffResponse;
import com.csms.staff.entity.Staff;
import com.csms.staff.mapper.StaffMapper;
import com.csms.staff.repository.StaffRepository;
import com.csms.staff.service.StaffService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class StaffServiceImpl implements StaffService {

    private final StaffRepository staffRepository;
    private final DepartmentRepository departmentRepository;
    private final StaffMapper staffMapper;

    @Override
    public ApiResponse<StaffResponse> create(CreateStaffRequest request) {

        if (staffRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new IllegalArgumentException("Staff email already exists");
        }

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new EntityNotFoundException("Department not found"));

        Staff staff = staffMapper.toEntity(request);
        staff.setDepartment(department);

        staff = staffRepository.save(staff);

        return ApiResponse.success(
                "Staff created successfully",
                staffMapper.toResponse(staff)
        );
    }

    @Override
    @Transactional(readOnly = true)
    public ApiResponse<List<StaffResponse>> getAll() {

        List<StaffResponse> staffList = staffRepository.findByActiveTrue()
                .stream()
                .map(staffMapper::toResponse)
                .toList();

        return ApiResponse.success(
                "Staff fetched successfully",
                staffList
        );
    }

    @Override
    @Transactional(readOnly = true)
    public ApiResponse<StaffResponse> getById(Long id) {

        Staff staff = staffRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Staff not found"));

        return ApiResponse.success(
                "Staff fetched successfully",
                staffMapper.toResponse(staff)
        );
    }

    @Override
    public ApiResponse<StaffResponse> update(Long id, CreateStaffRequest request) {

        Staff staff = staffRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Staff not found"));

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new EntityNotFoundException("Department not found"));

        staff.setName(request.getName());
        staff.setEmail(request.getEmail());
        staff.setPhone(request.getPhone());
        staff.setDepartment(department);

        staff = staffRepository.save(staff);

        return ApiResponse.success(
                "Staff updated successfully",
                staffMapper.toResponse(staff)
        );
    }

    @Override
    public ApiResponse<String> delete(Long id) {

        Staff staff = staffRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Staff not found"));

        staff.setActive(false);

        staffRepository.save(staff);

        return ApiResponse.success(
                "Staff deleted successfully",
                null
        );
    }
}