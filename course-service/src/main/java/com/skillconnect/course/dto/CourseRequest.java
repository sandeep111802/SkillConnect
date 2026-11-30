package com.skillconnect.course.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record CourseRequest(
        @NotBlank(message = "Title is required")
        @Size(max = 150, message = "Title must be at most 150 characters")
        String title,

        @NotBlank(message = "Category is required")
        @Size(max = 80, message = "Category must be at most 80 characters")
        String category,

        @Size(max = 2000, message = "Description must be at most 2000 characters")
        String description,

        @NotBlank(message = "Duration is required")
        @Size(max = 50, message = "Duration must be at most 50 characters")
        String duration,

        @NotBlank(message = "Trainer is required")
        @Size(max = 100, message = "Trainer must be at most 100 characters")
        String trainer,

        @NotNull(message = "Fee is required")
        @PositiveOrZero(message = "Fee cannot be negative")
        BigDecimal fee) {
}
