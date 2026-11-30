import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, Unique } from "typeorm";
import type { RequestLog as RequestLogModel, RequestLogDetails } from "@/modules/logs/domain/models/RequestLog";

@Entity("request_logs")
@Index("IDX_request_logs_created_at", ["createdAt"])
@Unique("UQ_request_logs_request_id", ["requestId"])
export class RequestLog implements RequestLogModel {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "request_id", type: "uuid" })
  requestId: string;

  @Column({ name: "user_id", type: "uuid", nullable: true })
  userId: string | null;

  @Column({ name: "user_email", type: "varchar", length: 255, nullable: true })
  userEmail: string | null;

  @Column({ name: "user_name", type: "varchar", length: 255, nullable: true })
  userName: string | null;

  @Column({ name: "method", type: "varchar", length: 10 })
  method: string;

  @Column({ name: "route", type: "varchar", length: 500 })
  route: string;

  @Column({ name: "module", type: "varchar", length: 100 })
  module: string;

  @Column({ name: "action", type: "varchar", length: 100 })
  action: string;

  @Column({ name: "status_code", type: "smallint" })
  statusCode: number;

  @Column({ name: "success", type: "boolean" })
  success: boolean;

  @Column({ name: "duration_ms", type: "integer" })
  durationMs: number;

  @Column({ name: "ip", type: "varchar", length: 64, nullable: true })
  ip: string | null;

  @Column({ name: "user_agent", type: "varchar", length: 500, nullable: true })
  userAgent: string | null;

  @Column({ name: "details", type: "jsonb", nullable: true })
  details: RequestLogDetails | null;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;
}
