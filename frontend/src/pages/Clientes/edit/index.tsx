import { useParams } from "react-router-dom";
import { ClienteFormPage } from "../@components/forms/ClienteFormPage";

export function EditCliente() {
  const { id } = useParams();
  return <ClienteFormPage id={id} title="Editar cliente" subtitle="Atualize os dados e a situação do cliente." />;
}
