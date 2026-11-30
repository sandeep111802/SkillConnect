package com.skillconnect.enrollment.controller;

import com.skillconnect.enrollment.dto.EnrollmentRequest;
import com.skillconnect.enrollment.exception.ForbiddenException;
import com.skillconnect.enrollment.model.Enrollment;
import com.skillconnect.enrollment.service.EnrollmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * The API Gateway validates the JWT and forwards the caller's identity in
 * the X-User-Id and X-User-Role headers.
 */
@RestController
@RequestMapping("/api/enrollments")
public class EnrollmentController {

    private final EnrollmentService service;

    public EnrollmentController(EnrollmentService service) {
        this.service = service;
    }

    /** POST /api/enrollments   body: {"courseId": 1}  - enrols the logged-in student. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Enrollment enroll(@RequestHeader(value = "X-User-Id", required = false) Long userId,
                             @RequestHeader(value = "X-User-Role", required = false) String role,
                             @Valid @RequestBody EnrollmentRequest request) {
        if (userId == null || !"STUDENT".equals(role)) {
            throw new ForbiddenException("Only students can enroll in courses");
        }
        return service.enroll(userId, request.courseId());
    }

    @GetMapping("/student/{studentId}")
    public List<Enrollment> byStudent(@PathVariable Long studentId,
                                      @RequestHeader(value = "X-User-Id", required = false) Long userId,
                                      @RequestHeader(value = "X-User-Role", required = false) String role) {
        requireSelfOrAdmin(studentId, userId, role);
        return service.findByStudent(studentId);
    }

    /** GET /api/enrollments/student/{studentId}/course/{courseId}  ->  {"enrolled": true|false} */
    @GetMapping("/student/{studentId}/course/{courseId}")
    public Map<String, Boolean> isEnrolled(@PathVariable Long studentId,
                                           @PathVariable Long courseId,
                                           @RequestHeader(value = "X-User-Id", required = false) Long userId,
                                           @RequestHeader(value = "X-User-Role", required = false) String role) {
        requireSelfOrAdmin(studentId, userId, role);
        return Map.of("enrolled", service.isEnrolled(studentId, courseId));
    }

    private void requireSelfOrAdmin(Long studentId, Long userId, String role) {
        boolean self = userId != null && userId.equals(studentId);
        if (!self && !"ADMIN".equals(role)) {
            throw new ForbiddenException("You can only view your own enrollments");
        }
    }
}
