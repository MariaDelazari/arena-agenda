import { GinasioFormPage } from "../@components/forms/GinasioFormPage";
import { useGinasioForm } from "../@components/forms/useGinasioForm";

export function CreateGinasio() {
  const { form, handleCancel, onSubmit } = useGinasioForm();

  return (
    <GinasioFormPage
      title="Novo ginásio"
      subtitle="Cada cadastro corresponde a uma área de uso exclusivo."
      submitLabel="Salvar ginásio"
      form={form}
      onCancel={handleCancel}
      onSubmit={onSubmit}
    />
  );
}
