package com.csms.user.service;

import com.csms.user.dto.request.CreateUserRequest;
import com.csms.user.dto.response.UserResponse;

import java.util.List;

public interface UserService {

    UserResponse createUser(CreateUserRequest request);

    List<UserResponse> getAllUsers();

    UserResponse getUserById(Long id);

}