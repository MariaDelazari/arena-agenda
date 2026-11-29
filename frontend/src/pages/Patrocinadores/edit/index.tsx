import { useParams } from "react-router-dom";
import { PatrocinadorFormPage } from "../@components/forms/PatrocinadorFormPage";

export function EditPatrocinador() {
  const { id } = useParams();
  return <PatrocinadorFormPage id={id} title="Editar patrocinador" subtitle="Atualize os dados e o apoio do patrocinador." />;
}
