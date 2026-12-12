package com.gym.class__serv.entity;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Possible statuses of a gym class")
public enum ClassStatus {

    @Schema(description = "Class is active and available")
    ACTIVE,

    @Schema(description = "Class has been cancelled")
    CANCELLED
}