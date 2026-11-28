import { UsuarioFormPage } from "../@components/forms/UsuarioFormPage";
import { useUsuarioForm } from "../@components/forms/useUsuarioForm";

export function CreateUsuario() {
  const { form, handleCancel, onSubmit } = useUsuarioForm();

  return (
    <UsuarioFormPage
      title="Novo usuário"
      subtitle="Cadastre um usuário ou um administrador."
      form={form}
      onCancel={handleCancel}
      onSubmit={onSubmit}
    />
  );
}
