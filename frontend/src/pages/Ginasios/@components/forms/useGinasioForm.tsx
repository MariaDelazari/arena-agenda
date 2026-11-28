import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useAppMessage } from "../../../../contexts/MessageProvider";
import { createGym, findGymById, updateGym } from "../../../../services/gymService";
import type { Gym, GymPayload } from "../../../../types";
import { getApiErrorMessage } from "../../../../utils/apiError";
import type { GinasioFormValues } from "../../shared/interface";

const toList = (text: string) =>
  text
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

function toFormValues(gym?: Gym): GinasioFormValues {
  return {
    name: gym?.name ?? "",
    address: gym?.address ?? "",
    description: gym?.description ?? "",
    capacity: gym?.capacity?.toString() ?? "",
    sports: gym?.sports.join(", ") ?? "",
    resources: gym?.resources.join(", ") ?? "",
    durations: gym?.durations.join(", ") ?? "60, 90, 120",
    minLeadMinutes: gym?.minLeadMinutes ?? 1440,
    maxLeadDays: gym?.maxLeadDays ?? 60,
    cancelLeadMinutes: gym?.cancelLeadMinutes ?? 60,
    active: gym?.active ?? true,
  };
}

function toPayload(values: GinasioFormValues): GymPayload {
  return {
    ...values,
    name: values.name.trim(),
    address: values.address.trim(),
    description: values.description.trim(),
    capacity: values.capacity ? Number(values.capacity) : null,
    sports: toList(values.sports),
    resources: toList(values.resources),
    durations: toList(values.durations).map(Number),
  };
}

export const validarDuracoes = (value: string) =>
  (toList(value).length > 0 && toList(value).every((item) => Number(item) > 0 && Number(item) % 30 === 0)) ||
  "Informe múltiplos de 30, separados por vírgula.";

export function useGinasioForm(id?: string) {
  const form = useForm<GinasioFormValues>({ defaultValues: toFormValues() });
  const message = useAppMessage();
  const navigate = useNavigate();
  const [loadingPage, setLoadingPage] = useState(!!id);

  const handleCancel = useCallback(() => navigate("/ginasios"), [navigate]);

  useEffect(() => {
    if (!id) return;
    findGymById(id)
      .then((gym) => form.reset(toFormValues(gym)))
      .catch((error) => {
        message.error(getApiErrorMessage(error, "Não foi possível carregar o ginásio."));
        handleCancel();
      })
      .finally(() => setLoadingPage(false));
  }, [form, handleCancel, id, message]);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      if (id) {
        await updateGym(id, toPayload(values));
        message.success("Ginásio atualizado com sucesso!");
      } else {
        await createGym(toPayload(values));
        message.success("Ginásio cadastrado com sucesso!");
      }
      handleCancel();
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível salvar o ginásio."));
    }
  });

  return { form, loadingPage, handleCancel, onSubmit };
}
