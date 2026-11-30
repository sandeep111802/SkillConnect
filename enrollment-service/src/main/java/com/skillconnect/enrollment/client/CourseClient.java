package com.skillconnect.enrollment.client;

import com.skillconnect.enrollment.dto.CourseDto;
import com.skillconnect.enrollment.exception.CourseServiceUnavailableException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.Optional;

/** REST client used by the Enrollment Service to talk to the Course Service. */
@Component
public class CourseClient {

    private final RestClient restClient;

    public CourseClient(RestClient.Builder builder, @Value("${course-service.url}") String baseUrl) {
        this.restClient = builder.baseUrl(baseUrl).build();
    }

    /** Returns the course, or empty if the Course Service answers 404. */
    public Optional<CourseDto> findById(Long courseId) {
        try {
            return Optional.ofNullable(
                    restClient.get().uri("/api/courses/{id}", courseId).retrieve().body(CourseDto.class));
        } catch (HttpClientErrorException.NotFound e) {
            return Optional.empty();
        } catch (RestClientException e) {
            throw new CourseServiceUnavailableException("Course service is not reachable right now");
        }
    }
}
