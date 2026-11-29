import { HandHeart } from "lucide-react";
import { DangerButton, SecondaryButton } from "../../../components/buttons";
import { FormActions } from "../../../components/FormActions";
import { Modal } from "../../../components/Modal";
import { PeopleListPage } from "../../../components/PeopleListPage";
import type { Sponsor } from "../../../types";
import { usePatrocinadores } from "./usePatrocinadores";

export function Patrocinadores() {
  const { list, deleting, busy, setDeleting, handleDelete, handleCreate, handleEdit, handleAskDelete } = usePatrocinadores();

  return (
    <>
      <PeopleListPage<Sponsor>
        icon={HandHeart}
        title="Patrocinadores"
        subtitle="Empresas e pessoas que apoiam o esporte nos ginásios públicos."
        createLabel="Novo patrocinador"
        emptyTitle="Nenhum patrocinador encontrado."
        list={list}
        person={(sponsor) => sponsor.person}
        active={(sponsor) => sponsor.active}
        onCreate={handleCreate}
        onEdit={handleEdit}
        onDelete={handleAskDelete}
        columns={[
          { title: "Apoio", render: (sponsor) => <span className="line-clamp-2">{sponsor.contribution || <span className="text-muted">—</span>}</span> },
          { title: "Contato", render: (sponsor) => sponsor.person.phone || sponsor.person.email || <span className="text-muted">—</span> },
        ]}
      />
      {deleting && (
        <Modal title="Excluir patrocinador" onClose={() => setDeleting(undefined)}>
          <p>
            Confirma a exclusão de <strong>{deleting.person.tradeName || deleting.person.name}</strong>?
          </p>
          <FormActions>
            <SecondaryButton disabled={busy} onClick={() => setDeleting(undefined)}>
              Voltar
            </SecondaryButton>
            <DangerButton disabled={busy} onClick={handleDelete}>
              {busy ? "Excluindo…" : "Excluir"}
            </DangerButton>
          </FormActions>
        </Modal>
      )}
    </>
  );
}
