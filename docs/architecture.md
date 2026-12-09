# Job Import System Architecture

## Overview

The system imports job listings from five configured Jobicy XML/RSS
feeds. Import tasks can also be submitted through the client, Swagger
UI, or a future frontend.

## Architecture Diagram

``` mermaid
flowchart TD
    FEEDS["Jobicy XML / RSS Feeds<br/>5 configured feeds"]
    CLIENT["Client / Swagger / Future Frontend"]

    API["FastAPI"]
    SUBMIT(["Submit import task"])
    REDIS["Redis Broker"]
    WORKER["Celery Worker"]

    PARSER["XML Feed Parser"]
    DEDUPE["Batch Duplicate Removal"]
    VALIDATE["Pydantic Validation"]
    SERVICE["Job Service"]
    JOBS[("MongoDB jobs collection")]

    PROCESSOR["Import Processor"]
    LOGS[("MongoDB import_logs collection")]

    FEEDS --> API
    CLIENT --> API
    API --> SUBMIT
    SUBMIT --> REDIS
    REDIS --> WORKER

    WORKER --> PARSER
    WORKER --> PROCESSOR

    PARSER --> DEDUPE
    DEDUPE --> VALIDATE
    VALIDATE --> SERVICE
    SERVICE --> JOBS

    PROCESSOR --> LOGS
```

## Component Responsibilities

  -----------------------------------------------------------------------
  Component                           Responsibility shown in the
                                      architecture
  ----------------------------------- -----------------------------------
  Jobicy XML / RSS Feeds              Provides job data through five
                                      configured feeds.

  Client / Swagger / Future Frontend  Provides an interface for
                                      submitting import requests.

  FastAPI                             Receives feed-related input and
                                      client requests.

  Submit import task                  Initiates an asynchronous import
                                      task.

  Redis Broker                        Queues the submitted task for
                                      background processing.

  Celery Worker                       Consumes the queued task and runs
                                      the processing components.

  XML Feed Parser                     Parses job data from XML/RSS feeds.

  Batch Duplicate Removal             Removes duplicate records in a
                                      batch.

  Pydantic Validation                 Validates parsed job data.

  Job Service                         Handles the job data before it is
                                      stored.

  MongoDB `jobs` collection           Stores job records.

  Import Processor                    Performs the import-processing
                                      branch and records import activity.

  MongoDB `import_logs` collection    Stores import log records.
  -----------------------------------------------------------------------

## Main Data Flow

1.  Job data is sourced from the five configured Jobicy XML/RSS feeds.
2.  A client, Swagger UI, or future frontend can also submit an import
    request to FastAPI.
3.  FastAPI submits the import task to Redis.
4.  A Celery worker receives the task from Redis.
5.  The worker runs two processing branches:
    -   **Job-data branch:** XML Feed Parser → Batch Duplicate Removal →
        Pydantic Validation → Job Service → MongoDB `jobs` collection.
    -   **Import-log branch:** Import Processor → MongoDB `import_logs`
        collection.

## Data Stores

-   **MongoDB `jobs` collection:** Stores the processed job records.
-   **MongoDB `import_logs` collection:** Stores import log information.

> This document describes only the components and connections
> represented in the supplied architecture diagram. Details such as
> retry policies, error handling, scheduling, and the exact fields
> stored in MongoDB are not specified in the diagram.
