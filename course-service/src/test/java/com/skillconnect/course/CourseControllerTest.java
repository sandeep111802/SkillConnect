package com.skillconnect.course;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CourseControllerTest {

    private static final String COURSE_JSON = """
            {"title":"Docker Basics","category":"DevOps","description":"Containers 101",
             "duration":"3 weeks","trainer":"Meera Iyer","fee":2999.00}""";

    @Autowired
    private MockMvc mockMvc;

    @Test
    void adminCanCreateCourse_andItCanBeRetrieved() throws Exception {
        mockMvc.perform(post("/api/courses")
                        .header("X-User-Role", "ADMIN")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(COURSE_JSON))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.title").value("Docker Basics"));

        mockMvc.perform(get("/api/courses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].title", hasItem("Docker Basics")));
    }

    @Test
    void studentCannotCreateCourse() throws Exception {
        mockMvc.perform(post("/api/courses")
                        .header("X-User-Role", "STUDENT")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(COURSE_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    void createCourse_withMissingFields_returns400() throws Exception {
        mockMvc.perform(post("/api/courses")
                        .header("X-User-Role", "ADMIN")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"\",\"fee\":-5}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.title").exists())
                .andExpect(jsonPath("$.errors.fee").exists());
    }

    @Test
    void getUnknownCourse_returns404() throws Exception {
        mockMvc.perform(get("/api/courses/99999"))
                .andExpect(status().isNotFound());
    }

    @Test
    void searchFindsCourseByCategory_updateAndDeleteWork() throws Exception {
        String body = mockMvc.perform(post("/api/courses")
                        .header("X-User-Role", "ADMIN")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Kubernetes Intro","category":"CloudOps","description":"Pods",
                                 "duration":"4 weeks","trainer":"Dev Patel","fee":3500}"""))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String id = body.replaceAll(".*\"id\":(\\d+).*", "$1");

        mockMvc.perform(get("/api/courses").param("search", "cloudops"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Kubernetes Intro"));

        mockMvc.perform(put("/api/courses/" + id)
                        .header("X-User-Role", "ADMIN")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Kubernetes Advanced","category":"CloudOps","description":"Pods",
                                 "duration":"6 weeks","trainer":"Dev Patel","fee":4500}"""))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Kubernetes Advanced"));

        mockMvc.perform(delete("/api/courses/" + id).header("X-User-Role", "ADMIN"))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/courses/" + id)).andExpect(status().isNotFound());
    }
}
