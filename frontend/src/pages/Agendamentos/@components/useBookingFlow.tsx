import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { PERMISSOES } from "../../../constants/permissions";
import { useAuth } from "../../../contexts/AuthProvider";
import { useAppMessage } from "../../../contexts/MessageProvider";
import { clientService } from "../../../services/peopleService";
import { createReservation, findAvailability, findAvailableDays, updateReservation } from "../../../services/reservationService";
import type { Availability, AvailableDay, Client, Gym, Reservation } from "../../../types";
import { getApiErrorMessage } from "../../../utils/apiError";
import { formatTime, isValidDate, today } from "../../../utils/time";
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

const DAYS_AHEAD = 31;
const ALL_DAY = Array.from({ length: 48 }, (_, index) => index * 30);

export function useBookingFlow({ gyms, initial, editing, onDone }: UseBookingFlowParams) {
  const { can } = useAuth();
  const canBookOutsideHours = can(PERMISSOES.AGENDAMENTOS_FORA_DO_HORARIO);
  const canChooseClient = can(PERMISSOES.AGENDAMENTOS_GERENCIAR);
  const canCreateClient = can(PERMISSOES.CLIENTES_CRIAR);
  const message = useAppMessage();
  const [gymId, setGymId] = useState(editing?.gymId ?? initial.gymId ?? gyms[0].id);
  const gym = gyms.find((item) => item.id === gymId) ?? gyms[0];
  const [date, setDate] = useState(editing?.date ?? initial.date ?? today());
  const [duration, setDuration] = useState(editing ? editing.ends - editing.starts : gym.durations[0]);
  const [start, setStart] = useState<number | null>(editing?.starts ?? initial.start ?? null);
  const [outsideHours, setOutsideHours] = useState(editing?.outsideHours ?? false);
  const [client, setClient] = useState<Client | null>(null);
  const [availability, setAvailability] = useState<Availability>();
  const [days, setDays] = useState<AvailableDay[]>([]);
  const [loading, setLoading] = useState(false);
  const pickFirstFreeDay = useRef(!editing && !initial.date);
  const form = useForm<ReservaFormValues>({ defaultValues: { title: editing?.title ?? "", notes: editing?.notes ?? "" } });

  useEffect(() => {
    if (editing?.clientId && canChooseClient) clientService.findById(editing.clientId).then(setClient).catch(() => setClient(null));
  }, [canChooseClient, editing?.clientId]);

  useEffect(() => {
    findAvailableDays({ gymId: gym.id, from: today(), days: DAYS_AHEAD, duration, excludeId: editing?.id, outsideHours })
      .then((found) => {
        setDays(found);
        if (pickFirstFreeDay.current) {
          pickFirstFreeDay.current = false;
          const firstFree = found.find((day) => day.free > 0);
          if (firstFree) setDate(firstFree.date);
        }
      })
      .catch(() => setDays([]));
  }, [duration, editing?.id, gym.id, outsideHours]);

  const loadAvailability = useCallback(() => {
    if (!isValidDate(date)) {
      setAvailability(undefined);
      return;
    }
    setLoading(true);
    findAvailability({ gymId: gym.id, date, duration, excludeId: editing?.id, outsideHours })
      .then((found) => {
        setAvailability(found);
        setStart((current) => (found.slots.some((slot) => slot.minute === current && slot.state === "available") ? current : null));
      })
      .catch((error) => message.error(getApiErrorMessage(error, "Não foi possível consultar os horários.")))
      .finally(() => setLoading(false));
  }, [date, duration, editing?.id, gym.id, message, outsideHours]);

  useEffect(() => {
    loadAvailability();
  }, [loadAvailability]);

  const hours = availability?.hours ?? [];
  const freeStarts = (availability?.slots ?? []).filter((slot) => slot.state === "available").map((slot) => slot.minute);
  const startOptions = outsideHours ? ALL_DAY.filter((minute) => minute + duration <= 1440) : freeStarts;
  const nextFreeDay = days.find((day) => day.date > date && day.free > 0);
  const canConfirm = start !== null && !loading && (outsideHours || freeStarts.includes(start));

  const onSubmit = form.handleSubmit(async ({ title, notes }) => {
    const payload = {
      gymId: gym.id,
      date,
      start: formatTime(start!),
      duration,
      title,
      notes,
      outsideHours,
      ...(canChooseClient && { clientId: client?.id ?? null }),
    };
    try {
      onDone(editing ? await updateReservation("BOOKING", editing.id, payload) : await createReservation("BOOKING", payload));
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível confirmar a reserva."));
      loadAvailability();
    }
  });

  return {
    canBookOutsideHours,
    canChooseClient,
    canCreateClient,
    gym,
    date,
    duration,
    start,
    outsideHours,
    client,
    hours,
    freeCount: freeStarts.length,
    startOptions,
    nextFreeDay,
    loading,
    canConfirm,
    form,
    onSubmit,
    setStart,
    setClient,
    handleGymChange: (id: string) => {
      const next = gyms.find((item) => item.id === id)!;
      setGymId(next.id);
      if (!next.durations.includes(duration)) setDuration(next.durations[0]);
    },
    handleDateChange: setDate,
    handleDurationChange: setDuration,
    handleOutsideHoursChange: setOutsideHours,
  };
}
