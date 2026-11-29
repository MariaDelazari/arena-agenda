import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { emptyPerson, toPersonPayload } from "../../../../components/PersonFields";
import { useAppMessage } from "../../../../contexts/MessageProvider";
import { clientService } from "../../../../services/peopleService";
import type { Client } from "../../../../types";
import { getApiErrorMessage } from "../../../../utils/apiError";
import type { ClienteFormValues } from "../../shared/interface";

export function useClienteForm(id?: string) {
  const form = useForm<ClienteFormValues>({
    defaultValues: { person: emptyPerson(), team: "", active: true, withLogin: false, email: "", password: "" },
  });
  const message = useAppMessage();
  const navigate = useNavigate();
  const [client, setClient] = useState<Client>();
  const [loadingPage, setLoadingPage] = useState(Boolean(id));

  const handleCancel = useCallback(() => navigate("/clientes"), [navigate]);

  useEffect(() => {
    if (!id) return;
    clientService
      .findById(id)
      .then((current) => {
        setClient(current);
        form.reset({ person: toPersonPayload(current.person), team: current.team, active: current.active, withLogin: false, email: "", password: "" });
      })
      .catch((error) => {
        message.error(getApiErrorMessage(error, "Não foi possível carregar o cliente."));
        handleCancel();
      })
      .finally(() => setLoadingPage(false));
  }, [form, handleCancel, id, message]);

  const onSubmit = form.handleSubmit(async ({ person, team, active, withLogin, email, password }) => {
    try {
      if (id) {
        await clientService.update(id, { person, team, active });
        message.success("Cliente atualizado.");
      } else {
        await clientService.create({ person, team, login: withLogin ? { email: email || person.email, password } : null });
        message.success("Cliente cadastrado.");
      }
      handleCancel();
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível salvar o cliente."));
    }
  });

  return { form, client, loadingPage, handleCancel, onSubmit };
}
