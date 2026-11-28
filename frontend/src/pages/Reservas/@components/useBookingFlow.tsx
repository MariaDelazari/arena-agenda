import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "../../../contexts/AuthProvider";
import { useAppMessage } from "../../../contexts/MessageProvider";
import { createReservation, findAvailability, updateReservation } from "../../../services/reservationService";
import type { Availability, Gym, Reservation } from "../../../types";
import { getApiErrorMessage } from "../../../utils/apiError";
import { addDays, formatTime, isValidDate, today } from "../../../utils/time";
import { type ReservaFormValues, slotPeriods } from "../shared/interface";

export interface BookingInitialValues {
  gymId?: string;
  date?: string;
  start?: number;
}

interface UseBookingFlowParams {
  gyms: Gym[];
  initial: BookingInitialValues;
  editing?: Reservation;
  onDone: (reservation: Reservation) => void;
}

const firstBookableDate = (gym: Gym) => addDays(today(), Math.floor(gym.minLeadMinutes / 1440) + 1);

export function useBookingFlow({ gyms, initial, editing, onDone }: UseBookingFlowParams) {
  const { isAdmin } = useAuth();
  const message = useAppMessage();
  const [gymId, setGymId] = useState(editing?.gymId ?? initial.gymId ?? gyms[0].id);
  const gym = gyms.find((item) => item.id === gymId) ?? gyms[0];
  const [date, setDate] = useState(editing?.date ?? initial.date ?? firstBookableDate(gym));
  const [duration, setDuration] = useState(editing ? editing.ends - editing.starts : gym.durations[0]);
  const [selected, setSelected] = useState<number | null>(editing?.starts ?? initial.start ?? null);
  const [outsideHours, setOutsideHours] = useState(editing?.outsideHours ?? false);
  const [availability, setAvailability] = useState<Availability>();
  const [loading, setLoading] = useState(false);
  const form = useForm<ReservaFormValues>({ defaultValues: { title: editing?.title ?? "", notes: editing?.notes ?? "" } });

  const loadAvailability = useCallback(() => {
    if (!isValidDate(date)) {
      setAvailability(undefined);
      return;
    }
    setLoading(true);
    findAvailability({ gymId: gym.id, date, duration, excludeId: editing?.id, outsideHours })
      .then(setAvailability)
      .catch((error) => message.error(getApiErrorMessage(error, "Não foi possível consultar os horários.")))
      .finally(() => setLoading(false));
  }, [date, duration, editing?.id, gym.id, message, outsideHours]);

  useEffect(() => {
    loadAvailability();
  }, [loadAvailability]);

  const hours = availability?.hours ?? [];
  const firstMinute = hours.length ? Math.min(...hours.map((window) => window.opens)) : 0;
  const lastMinute = hours.length ? Math.max(...hours.map((window) => window.closes)) : 0;
  const slots = availability?.slots.filter((slot) => slot.minute >= firstMinute && slot.minute < lastMinute) ?? [];
  const groups = slotPeriods
    .map((period) => ({ ...period, slots: slots.filter((slot) => slot.minute >= period.from && slot.minute < period.to) }))
    .filter((group) => group.slots.length);
  const freeCount = slots.filter((slot) => slot.state === "available").length;
  const canConfirm = slots.some((slot) => slot.minute === selected && slot.state === "available") && !loading;

  const onSubmit = form.handleSubmit(async ({ title, notes }) => {
    const payload = { gymId: gym.id, date, start: formatTime(selected!), duration, title, notes, outsideHours };
    try {
      onDone(editing ? await updateReservation("BOOKING", editing.id, payload) : await createReservation("BOOKING", payload));
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível confirmar a reserva."));
      loadAvailability();
    }
  });

  return {
    isAdmin,
    gym,
    date,
    duration,
    selected,
    outsideHours,
    hours,
    groups,
    freeCount,
    loading,
    canConfirm,
    form,
    onSubmit,
    setSelected,
    handleGymChange: (id: string) => {
      const next = gyms.find((item) => item.id === id)!;
      setGymId(next.id);
      setDuration(next.durations[0]);
      setSelected(null);
    },
    handleDateChange: (value: string) => {
      setDate(value);
      setSelected(null);
    },
    handleDurationChange: setDuration,
    handleOutsideHoursChange: (value: boolean) => {
      setOutsideHours(value);
      setSelected(null);
    },
  };
}
