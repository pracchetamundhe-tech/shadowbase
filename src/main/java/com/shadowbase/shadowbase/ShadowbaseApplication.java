package com.shadowbase.shadowbase;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication(scanBasePackages = {
    "com.shadowbase.shadowbase",
    "com.example.shadowbase"
})
public class ShadowbaseApplication {

    public static void main(String[] args) {
        SpringApplication.run(ShadowbaseApplication.class, args);
    }
}