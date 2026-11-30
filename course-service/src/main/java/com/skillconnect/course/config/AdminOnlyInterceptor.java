package com.skillconnect.course.config;

import com.skillconnect.course.exception.ForbiddenException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.servlet.HandlerInterceptor;

import java.util.Set;

/**
 * Only ADMIN users may add, update or delete courses.
 * The API Gateway validates the JWT and forwards the role in the X-User-Role header.
 */
public class AdminOnlyInterceptor implements HandlerInterceptor {

    private static final Set<String> WRITE_METHODS = Set.of("POST", "PUT", "PATCH", "DELETE");

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if (WRITE_METHODS.contains(request.getMethod())
                && !"ADMIN".equals(request.getHeader("X-User-Role"))) {
            throw new ForbiddenException("Only administrators can manage courses");
        }
        return true;
    }
}
