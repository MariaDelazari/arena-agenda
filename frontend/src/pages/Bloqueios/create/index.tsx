import { BloqueioFormPage } from "../@components/forms/BloqueioFormPage";
import { useBloqueioForm } from "../@components/forms/useBloqueioForm";

export function CreateBloqueio() {
  const { form, gyms, loadingPage, handleCancel, onSubmit } = useBloqueioForm();

  return (
    <BloqueioFormPage
      title="Novo bloqueio"
      submitLabel="Salvar bloqueio"
      form={form}
      gyms={gyms}
      loadingPage={loadingPage}
      onCancel={handleCancel}
      onSubmit={onSubmit}
    />
  );
}
