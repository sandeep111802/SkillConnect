package com.skillconnect.course.service;

import com.skillconnect.course.dto.CourseRequest;
import com.skillconnect.course.exception.CourseNotFoundException;
import com.skillconnect.course.model.Course;
import com.skillconnect.course.repository.CourseRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CourseService {

    private final CourseRepository repository;

    public CourseService(CourseRepository repository) {
        this.repository = repository;
    }

    public List<Course> findAll() {
        return repository.findAll();
    }

    /** Case-insensitive search on course title or category. */
    public List<Course> search(String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return repository.findAll();
        }
        String q = keyword.trim();
        return repository.findByTitleContainingIgnoreCaseOrCategoryContainingIgnoreCase(q, q);
    }

    public Course findById(Long id) {
        return repository.findById(id).orElseThrow(() -> new CourseNotFoundException(id));
    }

    public Course create(CourseRequest request) {
        return repository.save(apply(new Course(), request));
    }

    public Course update(Long id, CourseRequest request) {
        Course course = findById(id);
        return repository.save(apply(course, request));
    }

    public void delete(Long id) {
        Course course = findById(id);
        repository.delete(course);
    }

    private Course apply(Course course, CourseRequest r) {
        course.setTitle(r.title().trim());
        course.setCategory(r.category().trim());
        course.setDescription(r.description() == null ? null : r.description().trim());
        course.setDuration(r.duration().trim());
        course.setTrainer(r.trainer().trim());
        course.setFee(r.fee());
        return course;
    }
}
