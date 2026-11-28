import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useAppMessage } from "../../../contexts/MessageProvider";
import { createReservation, findAvailability, updateReservation } from "../../../services/reservationService";
import type { Availability, Gym, Reservation } from "../../../types";
import { getApiErrorMessage } from "../../../utils/apiError";
import { addDays, formatTime, isValidDate, today } from "../../../utils/time";
import type { ReservaFormValues } from "../shared/interface";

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

export function useBookingFlow({ gyms, initial, editing, onDone }: UseBookingFlowParams) {
  const message = useAppMessage();
  const [gymId, setGymId] = useState(editing?.gymId ?? initial.gymId ?? gyms[0].id);
  const gym = gyms.find((item) => item.id === gymId) ?? gyms[0];
  const [date, setDate] = useState(editing?.date ?? initial.date ?? addDays(today(), 1));
  const [duration, setDuration] = useState(editing ? editing.ends - editing.starts : gym.durations[0]);
  const [selected, setSelected] = useState<number | null>(editing?.starts ?? initial.start ?? null);
  const [summary, setSummary] = useState(false);
  const [availability, setAvailability] = useState<Availability>();
  const [loading, setLoading] = useState(false);
  const form = useForm<ReservaFormValues>({ defaultValues: { title: editing?.title ?? "", notes: editing?.notes ?? "" } });

  const loadAvailability = useCallback(() => {
    if (!isValidDate(date)) {
      setAvailability(undefined);
      return;
    }
    setLoading(true);
    findAvailability({ gymId: gym.id, date, duration, excludeId: editing?.id })
      .then(setAvailability)
      .catch((error) => message.error(getApiErrorMessage(error, "Não foi possível consultar os horários.")))
      .finally(() => setLoading(false));
  }, [date, duration, editing?.id, gym.id, message]);

  useEffect(() => {
    loadAvailability();
  }, [loadAvailability]);

  const resetChoice = () => {
    setSelected(null);
    setSummary(false);
  };

  const hours = availability?.hours ?? [];
  const firstMinute = hours.length ? Math.min(...hours.map((window) => window.opens)) : 0;
  const lastMinute = hours.length ? Math.max(...hours.map((window) => window.closes)) : 0;
  const slots = availability?.slots.filter((slot) => slot.minute >= firstMinute && slot.minute < lastMinute) ?? [];
  const canContinue = slots.some((slot) => slot.minute === selected && slot.state === "available") && !loading;

  const onSubmit = form.handleSubmit(async ({ title, notes }) => {
    const payload = { gymId: gym.id, date, start: formatTime(selected!), duration, title, notes };
    try {
      onDone(editing ? await updateReservation("BOOKING", editing.id, payload) : await createReservation("BOOKING", payload));
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível confirmar a reserva."));
      setSummary(false);
      loadAvailability();
    }
  });

  return {
    gym,
    date,
    duration,
    selected,
    summary,
    hours,
    slots,
    loading,
    canContinue,
    form,
    onSubmit,
    setSelected,
    setSummary,
    handleGymChange: (id: string) => {
      const next = gyms.find((item) => item.id === id)!;
      setGymId(next.id);
      setDuration(next.durations[0]);
      resetChoice();
    },
    handleDateChange: (value: string) => {
      setDate(value);
      resetChoice();
    },
    handleDurationChange: (value: number) => {
      setDuration(value);
      setSummary(false);
    },
  };
}
