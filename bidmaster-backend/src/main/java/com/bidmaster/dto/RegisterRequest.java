package com.bidmaster.dto;

import com.bidmaster.model.User.Role;
import lombok.Data;

@Data
public class RegisterRequest {
    private String name;
    private String phone;
    private String location;
    private String password;
    private Role role; // USER, HOST, ADMIN
}
