package com.onlineexam.gateway.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;

@Configuration
public class GatewayConfig {

    @Value("${services.auth-url:lb://AUTH-SERVICE}")
    private String authUrl;

    @Value("${services.exam-url:lb://EXAM-SERVICE}")
    private String examUrl;

    @Value("${services.submission-url:lb://SUBMISSION-SERVICE}")
    private String submissionUrl;

    @Value("${services.evaluation-url:lb://EVALUATION-SERVICE}")
    private String evaluationUrl;

    @Bean
    public RouteLocator customRouteLocator(RouteLocatorBuilder builder) {
        return builder.routes()
            .route("auth-service", r -> r.path("/api/auth/**", "/api/users/**")
                .uri(authUrl))
            .route("exam-service", r -> r.path("/api/exams/**", "/api/questions/**")
                .uri(examUrl))
            .route("submission-service", r -> r.path("/api/submissions/**")
                .uri(submissionUrl))
            .route("evaluation-service", r -> r.path("/api/evaluations/**")
                .uri(evaluationUrl))
            .build();
    }

    @Bean
    public org.springframework.web.cors.reactive.CorsWebFilter corsWebFilter() {
        org.springframework.web.cors.CorsConfiguration corsConfig = new org.springframework.web.cors.CorsConfiguration();
        corsConfig.addAllowedOrigin("http://localhost:5173");
        corsConfig.addAllowedOrigin("http://localhost:3000");
        corsConfig.addAllowedOrigin("http://localhost");
        corsConfig.addAllowedOrigin("http://127.0.0.1:3000");
        corsConfig.addAllowedOrigin("http://127.0.0.1:5173");
        corsConfig.addAllowedMethod("*");
        corsConfig.addAllowedHeader("*");
        corsConfig.setAllowCredentials(true);

        org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource source = 
            new org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", corsConfig);

        return new org.springframework.web.cors.reactive.CorsWebFilter(source);
    }
}
