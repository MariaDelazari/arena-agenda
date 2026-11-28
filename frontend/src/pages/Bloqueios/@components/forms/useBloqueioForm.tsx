import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAppMessage } from "../../../../contexts/MessageProvider";
import { findGyms } from "../../../../services/gymService";
import { createReservation, findReservationById, updateReservation } from "../../../../services/reservationService";
import type { Gym } from "../../../../types";
import { getApiErrorMessage } from "../../../../utils/apiError";
import { formatTime, today } from "../../../../utils/time";
import type { BloqueioFormValues } from "../../shared/interface";

export function useBloqueioForm(id?: string) {
  const form = useForm<BloqueioFormValues>({
    defaultValues: { gymId: "", date: today(), starts: 480, ends: 540, title: "", notes: "" },
  });
  const message = useAppMessage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [loadingPage, setLoadingPage] = useState(true);

  const handleCancel = useCallback(() => {
    const gymId = form.getValues("gymId") || searchParams.get("ginasio");
    navigate(gymId ? `/funcionamento?ginasio=${gymId}` : "/funcionamento");
  }, [form, navigate, searchParams]);

  useEffect(() => {
    Promise.all([findGyms({ active: true }), id ? findReservationById("BLOCK", id) : null])
      .then(([activeGyms, block]) => {
        setGyms(activeGyms);
        form.reset(
          block
            ? { gymId: block.gymId, date: block.date, starts: block.starts, ends: block.ends, title: block.title, notes: block.notes }
            : { ...form.getValues(), gymId: activeGyms.find((gym) => gym.id === searchParams.get("ginasio"))?.id ?? activeGyms[0]?.id ?? "" },
        );
      })
      .catch((error) => {
        message.error(getApiErrorMessage(error, "Não foi possível carregar o bloqueio."));
        handleCancel();
      })
      .finally(() => setLoadingPage(false));
  }, [form, handleCancel, id, message, searchParams]);

  const onSubmit = form.handleSubmit(async ({ starts, ends, ...values }) => {
    const payload = { ...values, start: formatTime(starts), end: formatTime(ends) };
    try {
      if (id) {
        await updateReservation("BLOCK", id, payload);
        message.success("Bloqueio atualizado com sucesso!");
      } else {
        await createReservation("BLOCK", payload);
        message.success("Bloqueio cadastrado com sucesso!");
      }
      handleCancel();
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível salvar o bloqueio."));
    }
  });

  return { form, gyms, loadingPage, handleCancel, onSubmit };
}
