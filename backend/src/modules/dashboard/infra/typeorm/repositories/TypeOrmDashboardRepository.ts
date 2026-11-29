import { postgresConnection } from "@/shared/infra/database/connection";
import type {
  ActiveGym,
  BookedMinutes,
  BookingsPerDay,
  DayReservation,
  UpcomingBlock,
  UpcomingException,
} from "@/modules/dashboard/domain/models/Dashboard";
import type { IDashboardRepository } from "@/modules/dashboard/domain/repositories/IDashboardRepository";

export class TypeOrmDashboardRepository implements IDashboardRepository {
  listReservationsOfDay(date: string): Promise<DayReservation[]> {
    return postgresConnection.query(
      `SELECT r.id, r.kind, r.starts, r.ends, r.title, r.outside_hours AS "outsideHours", g.name AS "gymName", coalesce(cp.name, p.name) AS "userName"
         FROM reservations r
         JOIN gyms g ON g.id = r.gym_id
         JOIN users u ON u.id = r.user_id
         JOIN people p ON p.id = u.person_id
         LEFT JOIN clients c ON c.id = r.client_id
         LEFT JOIN people cp ON cp.id = c.person_id
        WHERE r.status = 'CONFIRMED' AND r.date = $1
        ORDER BY r.starts, g.name`,
      [date],
    );
  }

  countBookingsPerDay(start: string, end: string): Promise<BookingsPerDay[]> {
    return postgresConnection.query(
      `SELECT to_char(date, 'YYYY-MM-DD') AS date, count(*)::int AS count
         FROM reservations
        WHERE kind = 'BOOKING' AND status = 'CONFIRMED' AND date BETWEEN $1 AND $2
        GROUP BY date`,
      [start, end],
    );
  }

  sumBookedMinutesByGym(start: string, end: string): Promise<BookedMinutes[]> {
    return postgresConnection.query(
      `SELECT gym_id AS "gymId", sum(ends - starts)::int AS minutes
         FROM reservations
        WHERE kind = 'BOOKING' AND status = 'CONFIRMED' AND outside_hours = false AND date BETWEEN $1 AND $2
        GROUP BY gym_id`,
      [start, end],
    );
  }

  listActiveGyms(): Promise<ActiveGym[]> {
    return postgresConnection.query(`SELECT id, name FROM gyms WHERE active ORDER BY name`);
  }

  async listActiveGymsWithoutHours(): Promise<string[]> {
    const rows: { name: string }[] = await postgresConnection.query(
      `SELECT g.name FROM gyms g
        WHERE g.active AND NOT EXISTS (SELECT 1 FROM weekly_hours h WHERE h.gym_id = g.id)
        ORDER BY g.name`,
    );
    return rows.map((row) => row.name);
  }

  listUpcomingExceptions(start: string, end: string): Promise<UpcomingException[]> {
    return postgresConnection.query(
      `SELECT to_char(e.date, 'YYYY-MM-DD') AS date, g.name AS "gymName", e.closed, e.opens, e.closes, e.reason
         FROM date_exceptions e
         JOIN gyms g ON g.id = e.gym_id
        WHERE g.active AND e.date BETWEEN $1 AND $2
        ORDER BY e.date, g.name`,
      [start, end],
    );
  }

  listUpcomingBlocks(start: string, end: string): Promise<UpcomingBlock[]> {
    return postgresConnection.query(
      `SELECT to_char(r.date, 'YYYY-MM-DD') AS date, g.name AS "gymName", r.starts, r.ends, r.title
         FROM reservations r
         JOIN gyms g ON g.id = r.gym_id
        WHERE r.kind = 'BLOCK' AND r.status = 'CONFIRMED' AND r.date BETWEEN $1 AND $2
        ORDER BY r.date, r.starts`,
      [start, end],
    );
  }

  async countPendingClients(): Promise<number> {
    const [{ count }]: { count: number }[] = await postgresConnection.query(`SELECT count(*)::int AS count FROM clients WHERE status = 'PENDING'`);
    return count;
  }

  async countActiveUsers(): Promise<number> {
    const [{ count }]: { count: number }[] = await postgresConnection.query(`SELECT count(*)::int AS count FROM users WHERE active`);
    return count;
  }
}
