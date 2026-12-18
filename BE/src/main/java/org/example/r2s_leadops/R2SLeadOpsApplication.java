package org.example.r2s_leadops;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class R2SLeadOpsApplication {

    public static void main(String[] args) {
        SpringApplication.run(R2SLeadOpsApplication.class, args);
    }

}
