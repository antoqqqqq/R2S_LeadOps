package org.example.r2s_leadops.controller.core;

import lombok.RequiredArgsConstructor;
import org.example.r2s_leadops.DTO.response.CourseResponse;
import org.example.r2s_leadops.repository.CourseRepository;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/courses")
@RequiredArgsConstructor
public class CourseController {
    private final CourseRepository courseRepository;

    @GetMapping
    public List<CourseResponse> getActiveCourses() {
        return courseRepository.findAll(Sort.by(Sort.Direction.ASC, "name")).stream()
                .filter(course -> "ACTIVE".equalsIgnoreCase(course.getStatus()))
                .map(course -> new CourseResponse(course.getId(), course.getCode(), course.getName()))
                .toList();
    }
}
