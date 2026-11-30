package com.skillconnect.enrollment;

import com.skillconnect.enrollment.client.CourseClient;
import com.skillconnect.enrollment.dto.CourseDto;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Optional;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class EnrollmentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private CourseClient courseClient;

    private void enroll(long studentId, long courseId) throws Exception {
        mockMvc.perform(post("/api/enrollments")
                .header("X-User-Id", studentId)
                .header("X-User-Role", "STUDENT")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"courseId\":" + courseId + "}"));
    }

    @Test
    void studentCanEnroll_andSeeItInMyEnrollments() throws Exception {
        when(courseClient.findById(1L)).thenReturn(Optional.of(new CourseDto(1L, "Java Basics")));

        mockMvc.perform(post("/api/enrollments")
                        .header("X-User-Id", 10)
                        .header("X-User-Role", "STUDENT")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"courseId\":1}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("ENROLLED"))
                .andExpect(jsonPath("$.courseTitle").value("Java Basics"));

        mockMvc.perform(get("/api/enrollments/student/10")
                        .header("X-User-Id", 10)
                        .header("X-User-Role", "STUDENT"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].courseId").value(1));

        mockMvc.perform(get("/api/enrollments/student/10/course/1")
                        .header("X-User-Id", 10)
                        .header("X-User-Role", "STUDENT"))
                .andExpect(jsonPath("$.enrolled").value(true));
    }

    @Test
    void enrollingTwice_returns409() throws Exception {
        when(courseClient.findById(2L)).thenReturn(Optional.of(new CourseDto(2L, "React Basics")));
        enroll(20, 2);

        mockMvc.perform(post("/api/enrollments")
                        .header("X-User-Id", 20)
                        .header("X-User-Role", "STUDENT")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"courseId\":2}"))
                .andExpect(status().isConflict());
    }

    @Test
    void enrollingInUnknownCourse_returns404() throws Exception {
        when(courseClient.findById(999L)).thenReturn(Optional.empty());

        mockMvc.perform(post("/api/enrollments")
                        .header("X-User-Id", 30)
                        .header("X-User-Role", "STUDENT")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"courseId\":999}"))
                .andExpect(status().isNotFound());
    }

    @Test
    void studentCannotViewAnotherStudentsEnrollments() throws Exception {
        mockMvc.perform(get("/api/enrollments/student/11")
                        .header("X-User-Id", 12)
                        .header("X-User-Role", "STUDENT"))
                .andExpect(status().isForbidden());
    }
}
