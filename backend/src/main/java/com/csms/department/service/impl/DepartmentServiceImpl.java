package com.csms.department.service.impl;

import com.csms.common.response.ApiResponse;
import com.csms.department.dto.request.CreateDepartmentRequest;
import com.csms.department.dto.response.DepartmentResponse;
import com.csms.department.entity.Department;
import com.csms.department.mapper.DepartmentMapper;
import com.csms.department.repository.DepartmentRepository;
import com.csms.department.service.DepartmentService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class DepartmentServiceImpl implements DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final DepartmentMapper departmentMapper;

    @Override
    public ApiResponse<DepartmentResponse> create(CreateDepartmentRequest request) {

        if (departmentRepository.findByName(request.getName()).isPresent()) {
            throw new IllegalArgumentException("Department already exists");
        }

        Department department = departmentMapper.toEntity(request);

        department = departmentRepository.save(department);

        return ApiResponse.success(
                "Department created successfully",
                departmentMapper.toResponse(department)
        );
    }

    @Override
    @Transactional(readOnly = true)
    public ApiResponse<List<DepartmentResponse>> getAll() {

        List<DepartmentResponse> departments = departmentRepository.findByActiveTrue()
                .stream()
                .map(departmentMapper::toResponse)
                .toList();

        return ApiResponse.success(
                "Departments fetched successfully",
                departments
        );
    }

    @Override
    @Transactional(readOnly = true)
    public ApiResponse<DepartmentResponse> getById(Long id) {

        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Department not found"));

        return ApiResponse.success(
                "Department fetched successfully",
                departmentMapper.toResponse(department)
        );
    }

    @Override
    public ApiResponse<DepartmentResponse> update(Long id, CreateDepartmentRequest request) {

        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Department not found"));

        department.setName(request.getName());
        department.setDescription(request.getDescription());

        department = departmentRepository.save(department);

        return ApiResponse.success(
                "Department updated successfully",
                departmentMapper.toResponse(department)
        );
    }

    @Override
    public ApiResponse<String> delete(Long id) {

        Department department = departmentRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Department not found"));

        department.setActive(false);

        departmentRepository.save(department);

        return ApiResponse.success(
                "Department deleted successfully",
                null
        );
    }
}