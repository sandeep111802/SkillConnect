package com.skillconnect.enrollment.service;

import com.skillconnect.enrollment.client.CourseClient;
import com.skillconnect.enrollment.dto.CourseDto;
import com.skillconnect.enrollment.exception.AlreadyEnrolledException;
import com.skillconnect.enrollment.exception.CourseNotFoundException;
import com.skillconnect.enrollment.model.Enrollment;
import com.skillconnect.enrollment.model.EnrollmentStatus;
import com.skillconnect.enrollment.repository.EnrollmentRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class EnrollmentService {

    private final EnrollmentRepository repository;
    private final CourseClient courseClient;

    public EnrollmentService(EnrollmentRepository repository, CourseClient courseClient) {
        this.repository = repository;
        this.courseClient = courseClient;
    }

    public Enrollment enroll(Long studentId, Long courseId) {
        // 1. verify with the Course Service that the course exists
        CourseDto course = courseClient.findById(courseId)
                .orElseThrow(() -> new CourseNotFoundException(courseId));

        // 2. prevent duplicate enrolment
        if (repository.existsByStudentIdAndCourseId(studentId, courseId)) {
            throw new AlreadyEnrolledException("You are already enrolled in this course");
        }

        Enrollment enrollment = new Enrollment();
        enrollment.setStudentId(studentId);
        enrollment.setCourseId(courseId);
        enrollment.setCourseTitle(course.title());
        enrollment.setEnrollmentDate(LocalDate.now());
        enrollment.setStatus(EnrollmentStatus.ENROLLED);
        return repository.save(enrollment);
    }

    public List<Enrollment> findByStudent(Long studentId) {
        return repository.findByStudentIdOrderByEnrollmentDateDescIdDesc(studentId);
    }

    public boolean isEnrolled(Long studentId, Long courseId) {
        return repository.existsByStudentIdAndCourseId(studentId, courseId);
    }
}
