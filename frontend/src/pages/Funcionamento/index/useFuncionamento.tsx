import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAppMessage } from "../../../contexts/MessageProvider";
import { deleteDateException, findGymSchedule, findGyms, saveDateException, updateWeeklyHours } from "../../../services/gymService";
import type { Gym, GymSchedule, WeeklyHour } from "../../../types";
import { getApiErrorMessage } from "../../../utils/apiError";
import type { ExcecaoFormValues } from "../shared/interface";

export function useFuncionamento() {
  const message = useAppMessage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [schedule, setSchedule] = useState<GymSchedule>();
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const gymId = searchParams.get("ginasio") || gyms[0]?.id;

  useEffect(() => {
    findGyms()
      .then((found) => {
        setGyms(found);
        if (!found.length) setLoading(false);
      })
      .catch((error) => {
        message.error(getApiErrorMessage(error, "Não foi possível carregar os ginásios."));
        setLoading(false);
      });
  }, [message]);

  useEffect(() => {
    if (!gymId) return;
    setLoading(true);
    findGymSchedule(gymId)
      .then(setSchedule)
      .catch((error) => message.error(getApiErrorMessage(error, "Não foi possível carregar o funcionamento.")))
      .finally(() => setLoading(false));
  }, [gymId, message]);

  const run = useCallback(
    async (task: () => Promise<GymSchedule>, success: string) => {
      setBusy(true);
      try {
        setSchedule(await task());
        message.success(success);
        return true;
      } catch (error) {
        message.error(getApiErrorMessage(error, "Não foi possível salvar o funcionamento."));
        return false;
      } finally {
        setBusy(false);
      }
    },
    [message],
  );

  const handleSaveHours = (hours: WeeklyHour[]) => run(() => updateWeeklyHours(gymId!, hours), "Funcionamento atualizado.");

  const handleSaveException = ({ closed, opens, closes, ...values }: ExcecaoFormValues) =>
    run(
      () => saveDateException(gymId!, { ...values, closed, opens: closed ? null : opens, closes: closed ? null : closes }),
      "Exceção salva.",
    );

  const handleDeleteException = (exceptionId: string) =>
    run(() => deleteDateException(gymId!, exceptionId), "Exceção removida.");

  return {
    gyms,
    gymId,
    schedule,
    loading,
    busy,
    handleSelectGym: (id: string) => setSearchParams({ ginasio: id }),
    handleSaveHours,
    handleSaveException,
    handleDeleteException,
  };
}
