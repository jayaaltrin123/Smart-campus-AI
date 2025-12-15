package com.smartcampus.model;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ProfileDTO {
    @Size(max = 100, message = "Full name must not exceed 100 characters")
    private String fullName;

    @Min(value = 13, message = "Age must be at least 13")
    @Max(value = 120, message = "Age must not exceed 120")
    private Integer age;

    @Pattern(regexp = "^[0-9+\\-() ]{0,20}$", message = "Invalid phone number format")
    private String phoneNumber;

    @Size(max = 500, message = "Address must not exceed 500 characters")
    private String address;

    @Size(max = 1000, message = "Bio must not exceed 1000 characters")
    private String bio;
}
