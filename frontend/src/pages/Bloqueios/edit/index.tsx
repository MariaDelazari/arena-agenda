import { useParams } from "react-router-dom";
import { BloqueioFormPage } from "../@components/forms/BloqueioFormPage";
import { useBloqueioForm } from "../@components/forms/useBloqueioForm";

export function EditBloqueio() {
  const { id } = useParams();
  const { form, gyms, loadingPage, handleCancel, onSubmit } = useBloqueioForm(id);

  return (
    <BloqueioFormPage
      title="Editar bloqueio"
      submitLabel="Salvar alterações"
      form={form}
      gyms={gyms}
      loadingPage={loadingPage}
      onCancel={handleCancel}
      onSubmit={onSubmit}
    />
  );
}
