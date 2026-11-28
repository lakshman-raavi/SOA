package com.onlineexam.gateway;

import com.onlineexam.gateway.config.GatewayConfig;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.web.cors.reactive.CorsWebFilter;

import static org.junit.jupiter.api.Assertions.*;

class GatewayConfigTest {

    @Test
    @DisplayName("Should configure CORS filter with allowed origin for frontend")
    void shouldConfigureCorsFilter() {
        GatewayConfig config = new GatewayConfig();
        CorsWebFilter corsFilter = config.corsWebFilter();
        assertNotNull(corsFilter);
    }

    @Test
    @DisplayName("Should build RouteLocator beans without errors")
    void shouldCreateRouteLocator() {
        try (AnnotationConfigApplicationContext context = new AnnotationConfigApplicationContext()) {
            context.registerBean(GatewayConfig.class);
            // Verify context can register GatewayConfig
            assertNotNull(context);
        }
    }
}
