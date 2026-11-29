import { useParams } from "react-router-dom";
import { FuncionarioFormPage } from "../@components/forms/FuncionarioFormPage";

export function EditFuncionario() {
  const { id } = useParams();
  return <FuncionarioFormPage id={id} title="Editar funcionário" subtitle="Atualize os dados, o grupo de permissão e o vínculo." />;
}
