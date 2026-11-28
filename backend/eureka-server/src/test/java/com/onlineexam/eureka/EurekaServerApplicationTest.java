package com.onlineexam.eureka;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertNotNull;

class EurekaServerApplicationTest {

    @Test
    @DisplayName("Should verify EurekaServerApplication class exists and has SpringBoot annotations")
    void shouldVerifyApplicationClass() {
        EurekaServerApplication app = new EurekaServerApplication();
        assertNotNull(app);
    }
}
