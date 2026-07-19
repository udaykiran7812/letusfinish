package com.csms.staff.dto.response;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class StaffResponse {

    private Long id;
    private String name;
    private String email;
    private String phone;
    private Long departmentId;
    private String departmentName;
}