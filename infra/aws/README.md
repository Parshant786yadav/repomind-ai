# AWS Production Deployment Guide

## Recommended Topology
- **Compute**: AWS ECS Fargate (4 services: `repomind-backend`, `repomind-celery-worker`, `repomind-celery-beat`, `repomind-frontend`)
- **Database**: Amazon RDS for PostgreSQL 16 (Multi-AZ)
- **Cache & Broker**: Amazon ElastiCache for Redis 7
- **Vector Store**: Qdrant Cloud or dedicated ECS Fargate service with EFS/EBS persistent volume
- **Load Balancing & TLS**: Application Load Balancer (ALB) with AWS Certificate Manager (ACM)
- **Secrets**: AWS Secrets Manager (referenced in `ecs-task-definition.json`)
