import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { emptyPerson, toPersonPayload } from "../../../../components/PersonFields";
import { useAppMessage } from "../../../../contexts/MessageProvider";
import { sponsorService } from "../../../../services/peopleService";
import { getApiErrorMessage } from "../../../../utils/apiError";
import type { PatrocinadorFormValues } from "../../shared/interface";

export function usePatrocinadorForm(id?: string) {
  const form = useForm<PatrocinadorFormValues>({ defaultValues: { person: { ...emptyPerson(), kind: "JURIDICA" }, contribution: "", active: true } });
  const message = useAppMessage();
  const navigate = useNavigate();
  const [loadingPage, setLoadingPage] = useState(Boolean(id));

  const handleCancel = useCallback(() => navigate("/patrocinadores"), [navigate]);

  useEffect(() => {
    if (!id) return;
    sponsorService
      .findById(id)
      .then((current) => form.reset({ person: toPersonPayload(current.person), contribution: current.contribution, active: current.active }))
      .catch((error) => {
        message.error(getApiErrorMessage(error, "Não foi possível carregar o patrocinador."));
        handleCancel();
      })
      .finally(() => setLoadingPage(false));
  }, [form, handleCancel, id, message]);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      if (id) await sponsorService.update(id, values);
      else await sponsorService.create(values);
      message.success(id ? "Patrocinador atualizado." : "Patrocinador cadastrado.");
      handleCancel();
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível salvar o patrocinador."));
    }
  });

  return { form, loadingPage, handleCancel, onSubmit };
}
