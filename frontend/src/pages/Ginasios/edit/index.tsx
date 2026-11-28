import { useParams } from "react-router-dom";
import { GinasioFormPage } from "../@components/forms/GinasioFormPage";
import { useGinasioForm } from "../@components/forms/useGinasioForm";

export function EditGinasio() {
  const { id } = useParams();
  const { form, loadingPage, handleCancel, onSubmit } = useGinasioForm(id);

  return (
    <GinasioFormPage
      title="Editar ginásio"
      subtitle="Atualize os dados e a política de reservas do ginásio."
      submitLabel="Salvar alterações"
      form={form}
      loadingPage={loadingPage}
      onCancel={handleCancel}
      onSubmit={onSubmit}
    />
  );
}
