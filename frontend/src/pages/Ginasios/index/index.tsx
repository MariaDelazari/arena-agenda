import { Plus } from "lucide-react";
import { DangerButton, PrimaryButton, SecondaryButton } from "../../../components/buttons";
import { Empty } from "../../../components/Empty";
import { FormActions } from "../../../components/FormActions";
import { FilterField, SearchInput } from "../../../components/inputs";
import { Loading } from "../../../components/Loading";
import { Modal } from "../../../components/Modal";
import { PageHeader } from "../../../components/PageHeader";
import { plural } from "../../../utils/format";
import { GymCard } from "../@components/GymCard";
import { type GinasioStatusFilter, ginasioStatusOptions } from "../shared/interface";
import { useGinasios } from "./useGinasios";

export function Ginasios() {
  const {
    isAdmin,
    search,
    status,
    gyms,
    loading,
    deleting,
    busy,
    setSearch,
    setStatus,
    setDeleting,
    handleDelete,
    handleCreate,
    handleEdit,
    handleBook,
    handleSchedule,
  } = useGinasios();

  return (
    <>
      <PageHeader
        title="Ginásios"
        subtitle="Modalidades, equipamentos e regras de reserva de cada ginásio."
        actions={
          isAdmin && (
            <PrimaryButton onClick={handleCreate}>
              <Plus size={18} />
              Cadastrar ginásio
            </PrimaryButton>
          )
        }
      />
      <div className="mb-6 flex flex-wrap items-center gap-2.5 md:gap-[15px]">
        <SearchInput value={search} onChange={setSearch} placeholder="Buscar por nome ou localização" />
        {isAdmin && (
          <FilterField label="Situação">
            <select value={status} onChange={(event) => setStatus(event.target.value as GinasioStatusFilter)}>
              {ginasioStatusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </FilterField>
        )}
        <span className="ml-auto text-xs whitespace-nowrap text-sage">{plural(gyms.length, "ginásio", "ginásios")}</span>
      </div>
      {loading ? (
        <Loading />
      ) : gyms.length ? (
        <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3 xl:gap-[21px]">
          {gyms.map((gym) => (
            <GymCard
              key={gym.id}
              gym={gym}
              isAdmin={isAdmin}
              onBook={() => handleBook(gym)}
              onEdit={() => handleEdit(gym)}
              onSchedule={() => handleSchedule(gym)}
              onDelete={() => setDeleting(gym)}
            />
          ))}
        </div>
      ) : (
        <Empty
          title="Nenhum ginásio encontrado"
          description={
            search
              ? "Ajuste a pesquisa ou os filtros."
              : isAdmin
                ? "Cadastre um ginásio e configure o funcionamento para liberar as reservas."
                : "Ainda não há ginásios disponíveis."
          }
          action={
            isAdmin &&
            !search && (
              <PrimaryButton onClick={handleCreate}>
                <Plus size={17} />
                Cadastrar ginásio
              </PrimaryButton>
            )
          }
        />
      )}
      {deleting && (
        <Modal
          title="Excluir este ginásio?"
          description="A exclusão só é permitida se não houver histórico de reservas ou bloqueios; caso contrário, inative-o."
          onClose={() => setDeleting(undefined)}
        >
          <strong>{deleting.name}</strong>
          <FormActions>
            <SecondaryButton onClick={() => setDeleting(undefined)} disabled={busy}>
              Voltar
            </SecondaryButton>
            <DangerButton onClick={handleDelete} disabled={busy}>
              {busy ? "Excluindo…" : "Excluir ginásio"}
            </DangerButton>
          </FormActions>
        </Modal>
      )}
    </>
  );
}
