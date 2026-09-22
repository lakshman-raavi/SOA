package com.onlineexam.auth.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import org.springframework.context.annotation.Configuration;

@Configuration
@OpenAPIDefinition(
        info = @Info(
                title = "Online Examination System - Auth Service API", 
                version = "1.0", 
                description = "Authentication and User Management.\n\n" +
                              "**Reviewer Instructions:**\n" +
                              "1. Scroll down to `POST /api/auth/login` and click **Try it out**.\n" +
                              "2. Enter a valid username and password (e.g., `student_demo` / `password123`) and click **Execute**.\n" +
                              "3. Copy the `token` value from the Response body.\n" +
                              "4. Click the green **Authorize** button at the top of the page.\n" +
                              "5. Paste the token into the **Value** box and click **Authorize**."
        ),
        security = @SecurityRequirement(name = "BearerAuth")
)
@SecurityScheme(
        name = "BearerAuth",
        type = SecuritySchemeType.HTTP,
        scheme = "bearer",
        bearerFormat = "JWT"
)
public class OpenApiConfig {
}
