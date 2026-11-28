import { useParams } from "react-router-dom";
import { UsuarioFormPage } from "../@components/forms/UsuarioFormPage";
import { useUsuarioForm } from "../@components/forms/useUsuarioForm";

export function EditUsuario() {
  const { id } = useParams();
  const { form, user, loadingPage, handleCancel, onSubmit } = useUsuarioForm(id!);

  return <UsuarioFormPage form={form} user={user} loadingPage={loadingPage} onCancel={handleCancel} onSubmit={onSubmit} />;
}
