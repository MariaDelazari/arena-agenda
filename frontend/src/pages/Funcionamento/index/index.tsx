import { Clock3 } from "lucide-react";
import { Empty } from "../../../components/Empty";
import { FilterField } from "../../../components/inputs";
import { Loading } from "../../../components/Loading";
import { PageHeader } from "../../../components/PageHeader";
import { Panel } from "../../../components/Panel";
import { DateExceptionsForm } from "../@components/DateExceptionsForm";
import { WeeklyHoursForm } from "../@components/WeeklyHoursForm";
import { useFuncionamento } from "./useFuncionamento";

export function Funcionamento() {
  const { gyms, gymId, schedule, loading, busy, handleSelectGym, handleSaveHours, handleSaveException, handleDeleteException } =
    useFuncionamento();

  return (
    <>
      <PageHeader icon={Clock3}
        title="Funcionamento"
        subtitle="Horários semanais e exceções (feriados e datas especiais) de cada ginásio."
      />
      <div className="mb-4">
        <FilterField label="Ginásio">
          <select value={gymId ?? ""} onChange={(event) => handleSelectGym(event.target.value)}>
            {gyms.map((gym) => (
              <option value={gym.id} key={gym.id}>
                {gym.name}
              </option>
            ))}
          </select>
        </FilterField>
      </div>
      {loading ? (
        <Loading />
      ) : !gyms.length ? (
        <Panel>
          <Empty title="Nenhum ginásio cadastrado." description="Cadastre um ginásio para configurar o funcionamento." />
        </Panel>
      ) : schedule ? (
        <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
          <WeeklyHoursForm hours={schedule.hours} busy={busy} onSave={handleSaveHours} />
          <DateExceptionsForm exceptions={schedule.exceptions} busy={busy} onSave={handleSaveException} onDelete={handleDeleteException} />
        </div>
      ) : null}
    </>
  );
}
