import { Clock3 } from "lucide-react";
import { Empty } from "../../../components/Empty";
import { Loading } from "../../../components/Loading";
import { PageHeader } from "../../../components/PageHeader";
import { Panel } from "../../../components/Panel";
import type { GymSchedule } from "../../../types";
import { ExcecoesGinasio } from "../@components/ExcecoesGinasio";
import { JornadaSemanal } from "../@components/JornadaSemanal";
import { useJornadaSemanal } from "../@components/useJornadaSemanal";
import { useFuncionamento } from "./useFuncionamento";

function FuncionamentoContent({ schedule, ...props }: { schedule: GymSchedule } & Omit<ReturnType<typeof useFuncionamento>, "schedule">) {
  const jornada = useJornadaSemanal(schedule.hours);

  return (
    <div className="flex flex-col gap-4">
      <JornadaSemanal state={jornada} busy={props.busy} onSave={() => void props.handleSaveHours(jornada.toWeeklyHours())} />
      <ExcecoesGinasio
        exceptions={schedule.exceptions}
        blocks={props.blocks}
        busy={props.busy}
        onSave={props.handleSaveException}
        onDeleteException={props.handleDeleteException}
        onReleaseBlock={props.handleReleaseBlock}
      />
    </div>
  );
}

export function Funcionamento() {
  const { schedule, ...props } = useFuncionamento();
  const { gyms, gymId, loading, handleSelectGym } = props;

  return (
    <>
      <PageHeader
        icon={Clock3}
        title="Funcionamento"
        subtitle="Jornada semanal, exceções e bloqueios de cada ginásio."
        actions={
          gyms.length > 0 && (
            <label className="w-full flex-row items-center gap-2 font-normal text-muted sm:w-auto">
              Ginásio
              <select className="sm:w-72" value={gymId ?? ""} onChange={(event) => handleSelectGym(event.target.value)}>
                {gyms.map((gym) => (
                  <option value={gym.id} key={gym.id}>
                    {gym.name}
                  </option>
                ))}
              </select>
            </label>
          )
        }
      />
      {loading ? (
        <Panel>
          <Loading />
        </Panel>
      ) : !gyms.length ? (
        <Panel>
          <Empty title="Nenhum ginásio cadastrado." description="Cadastre um ginásio para configurar o funcionamento." />
        </Panel>
      ) : schedule ? (
        <FuncionamentoContent key={gymId} schedule={schedule} {...props} />
      ) : null}
    </>
  );
}
