import { GinasioFormPage } from "../@components/forms/GinasioFormPage";
import { useGinasioForm } from "../@components/forms/useGinasioForm";

export function CreateGinasio() {
  const { form, handleCancel, onSubmit } = useGinasioForm();

  return (
    <GinasioFormPage
      title="Novo ginásio"
      subtitle="Cada cadastro representa uma área de reserva exclusiva."
      submitLabel="Salvar ginásio"
      form={form}
      onCancel={handleCancel}
      onSubmit={onSubmit}
    />
  );
}
