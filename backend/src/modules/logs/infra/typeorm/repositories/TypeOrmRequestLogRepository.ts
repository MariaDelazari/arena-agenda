import type { IPaginatedResult } from "@/shared/dto/IPaginationDto";
import { postgresConnection } from "@/shared/infra/database/connection";
import type { ICreateRequestLogDto } from "@/modules/logs/application/dto/ICreateRequestLogDto";
import type { IFilterRequestLogsDto } from "@/modules/logs/application/dto/IFilterRequestLogsDto";
import type { RequestLogSummary } from "@/modules/logs/domain/models/RequestLogSummary";
import type { IRequestLogRepository } from "@/modules/logs/domain/repositories/IRequestLogRepository";
import { RequestLog } from "../entities/RequestLog";

const LOCAL_DATE = "(log.created_at AT TIME ZONE 'America/Sao_Paulo')::date";

export class TypeOrmRequestLogRepository implements IRequestLogRepository {
  private readonly repository = postgresConnection.getRepository(RequestLog);

  async create(data: ICreateRequestLogDto): Promise<void> {
    await this.repository.save(this.repository.create(data));
  }

  async findAll({ search, module, method, success, dateFrom, dateTo, page, limit }: IFilterRequestLogsDto): Promise<IPaginatedResult<RequestLog>> {
    const query = this.repository
      .createQueryBuilder("log")
      .orderBy("log.created_at", "DESC")
      .skip((page - 1) * limit)
      .take(limit);
    if (search) {
      query.andWhere("(log.route ILIKE :term OR log.user_email ILIKE :term OR log.user_name ILIKE :term OR log.ip ILIKE :term)", {
        term: `%${search}%`,
      });
    }
    if (module) query.andWhere("log.module = :module", { module });
    if (method) query.andWhere("log.method = :method", { method });
    if (success !== undefined) query.andWhere("log.success = :success", { success });
    if (dateFrom) query.andWhere(`${LOCAL_DATE} >= :dateFrom`, { dateFrom });
    if (dateTo) query.andWhere(`${LOCAL_DATE} <= :dateTo`, { dateTo });
    const [data, total] = await query.getManyAndCount();
    return { data, total };
  }

  findById(id: string): Promise<RequestLog | null> {
    return this.repository.findOneBy({ id });
  }

  async summary(today: string): Promise<RequestLogSummary> {
    const row = await this.repository
      .createQueryBuilder("log")
      .select("COUNT(*)::int", "total")
      .addSelect("COUNT(*) FILTER (WHERE log.success)::int", "successes")
      .addSelect("COUNT(*) FILTER (WHERE NOT log.success)::int", "failures")
      .addSelect(`COUNT(*) FILTER (WHERE ${LOCAL_DATE} = :today)::int`, "today")
      .addSelect("COUNT(DISTINCT log.user_email) FILTER (WHERE log.success)::int", "distinctUsers")
      .setParameter("today", today)
      .getRawOne<RequestLogSummary>();
    return row ?? { total: 0, successes: 0, failures: 0, today: 0, distinctUsers: 0 };
  }

  async listModules(): Promise<string[]> {
    const rows = await this.repository.createQueryBuilder("log").select("DISTINCT log.module", "module").orderBy("module").getRawMany<{ module: string }>();
    return rows.map((row) => row.module);
  }
}
