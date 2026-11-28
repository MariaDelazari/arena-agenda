import { useParams } from "react-router-dom";
import { UsuarioFormPage } from "../@components/forms/UsuarioFormPage";
import { useUsuarioForm } from "../@components/forms/useUsuarioForm";

export function EditUsuario() {
  const { id } = useParams();
  const { form, loadingPage, handleCancel, onSubmit } = useUsuarioForm(id);

  return (
    <UsuarioFormPage
      title="Gerenciar acesso"
      subtitle="Perfil e situação da conta."
      form={form}
      editing
      loadingPage={loadingPage}
      onCancel={handleCancel}
      onSubmit={onSubmit}
    />
  );
}
