import type { DateException } from "@/modules/gyms/domain/models/DateException";
import type { Gym } from "@/modules/gyms/domain/models/Gym";
import type { WeeklyHour } from "@/modules/gyms/domain/models/WeeklyHour";

export class GymViewModel {
  static toHTTP(gym: Gym) {
    return {
      id: gym.id,
      name: gym.name,
      description: gym.description,
      address: gym.address,
      capacity: gym.capacity,
      sports: gym.sports,
      resources: gym.resources,
      active: gym.active,
      durations: gym.durations,
      minLeadMinutes: gym.minLeadMinutes,
      maxLeadDays: gym.maxLeadDays,
      cancelLeadMinutes: gym.cancelLeadMinutes,
    };
  }

  static toHTTPSchedule({ gym, hours, exceptions }: { gym: Gym; hours: WeeklyHour[]; exceptions: DateException[] }) {
    return {
      gym: GymViewModel.toHTTP(gym),
      hours: hours.map(({ weekday, opens, closes }) => ({ weekday, opens, closes })),
      exceptions: exceptions.map(({ id, date, closed, opens, closes, reason }) => ({ id, date, closed, opens, closes, reason })),
    };
  }
}
