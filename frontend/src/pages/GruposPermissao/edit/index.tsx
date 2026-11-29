import { useParams } from "react-router-dom";
import { GrupoPermissaoFormPage } from "../@components/forms/GrupoPermissaoFormPage";

export function EditGrupoPermissao() {
  const { id } = useParams();
  return <GrupoPermissaoFormPage id={id} title="Editar grupo de permissão" subtitle="Ajuste o nome e as permissões do grupo." />;
}
