package com.skillconnect.course.config;

import com.skillconnect.course.model.Course;
import com.skillconnect.course.repository.CourseRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

/** Adds a few sample courses on first start so the UI is not empty. */
@Component
@Profile("!test")
public class DataSeeder implements CommandLineRunner {

    private final CourseRepository repository;

    public DataSeeder(CourseRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(String... args) {
        if (repository.count() > 0) {
            return;
        }
        repository.saveAll(List.of(
                course("Java Programming Fundamentals", "Programming",
                        "Core Java syntax, OOP principles, collections and exception handling.",
                        "6 weeks", "Anita Sharma", "4999.00"),
                course("Spring Boot Microservices", "Backend",
                        "Build REST APIs and microservices with Spring Boot, JPA and JWT.",
                        "8 weeks", "Rahul Verma", "7999.00"),
                course("React for Beginners", "Frontend",
                        "Components, props, state, hooks and routing with React.",
                        "5 weeks", "Priya Nair", "5499.00"),
                course("SQL and Database Design", "Database",
                        "Relational modelling, joins, indexing and query optimisation on MySQL.",
                        "4 weeks", "Karan Mehta", "3999.00"),
                course("Data Structures and Algorithms", "Programming",
                        "Arrays, linked lists, trees, graphs, sorting and problem solving.",
                        "10 weeks", "Anita Sharma", "6499.00"),
                course("Git and GitHub Essentials", "Tools",
                        "Version control workflows, branching, pull requests and collaboration.",
                        "2 weeks", "Sameer Khan", "1999.00")));
    }

    private Course course(String title, String category, String description,
                          String duration, String trainer, String fee) {
        Course c = new Course();
        c.setTitle(title);
        c.setCategory(category);
        c.setDescription(description);
        c.setDuration(duration);
        c.setTrainer(trainer);
        c.setFee(new BigDecimal(fee));
        return c;
    }
}
