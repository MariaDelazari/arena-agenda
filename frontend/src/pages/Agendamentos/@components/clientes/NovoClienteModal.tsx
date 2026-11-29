import { FormProvider, useForm } from "react-hook-form";
import { PrimaryButton, SecondaryButton } from "../../../../components/buttons";
import { FormActions } from "../../../../components/FormActions";
import { TextInput } from "../../../../components/inputs";
import { Modal } from "../../../../components/Modal";
import { emptyPerson } from "../../../../components/PersonFields";
import { useAppMessage } from "../../../../contexts/MessageProvider";
import { clientService } from "../../../../services/peopleService";
import type { Client, PersonPayload } from "../../../../types";
import { getApiErrorMessage } from "../../../../utils/apiError";

interface NovoClienteModalProps {
  onClose: () => void;
  onCreated: (client: Client) => void;
}

export function NovoClienteModal({ onClose, onCreated }: NovoClienteModalProps) {
  const message = useAppMessage();
  const form = useForm<{ person: PersonPayload; team: string }>({ defaultValues: { person: emptyPerson(), team: "" } });
  const { register, formState, handleSubmit } = form;

  const submit = handleSubmit(async ({ person, team }) => {
    try {
      const client = await clientService.create({ person, team, login: null });
      message.success("Cliente cadastrado.");
      onCreated(client);
    } catch (error) {
      message.error(getApiErrorMessage(error, "Não foi possível cadastrar o cliente."));
    }
  });

  return (
    <Modal title="Novo cliente" description="Cadastro rápido. Os demais dados podem ser completados depois em Clientes." onClose={onClose}>
      <FormProvider {...form}>
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <TextInput
            label="Nome"
            error={formState.errors.person?.name?.message}
            {...register("person.name", { required: "Informe o nome.", minLength: { value: 2, message: "Use ao menos 2 caracteres." } })}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput label="Telefone" optional {...register("person.phone")} />
            <TextInput label="CPF" optional inputMode="numeric" error={formState.errors.person?.document?.message} {...register("person.document")} />
          </div>
          <TextInput label="Equipe ou entidade" optional {...register("team")} />
          <FormActions>
            <SecondaryButton onClick={onClose}>Cancelar</SecondaryButton>
            <PrimaryButton type="submit" disabled={formState.isSubmitting}>
              {formState.isSubmitting ? "Salvando…" : "Cadastrar cliente"}
            </PrimaryButton>
          </FormActions>
        </form>
      </FormProvider>
    </Modal>
  );
}
