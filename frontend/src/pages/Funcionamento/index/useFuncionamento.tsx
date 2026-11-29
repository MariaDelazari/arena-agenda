import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAppMessage } from "../../../contexts/MessageProvider";
import { deleteDateException, findGymSchedule, findGyms, saveDateException, updateWeeklyHours } from "../../../services/gymService";
import { cancelReservation, createReservation, findReservations } from "../../../services/reservationService";
import type { Gym, GymSchedule, Reservation, WeeklyHour } from "../../../types";
import { getApiErrorMessage } from "../../../utils/apiError";
import { formatTime } from "../../../utils/time";
import type { ExcecaoFormValues } from "../shared/interface";

const BLOCK_LIMIT = 100;

export function useFuncionamento() {
  const message = useAppMessage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [schedule, setSchedule] = useState<GymSchedule>();
  const [blocks, setBlocks] = useState<Reservation[]>([]);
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

  const loadBlocks = useCallback(
    (id: string) => findReservations("BLOCK", { gymId: id, status: "CONFIRMED", limit: BLOCK_LIMIT }).then((result) => setBlocks(result.data)),
    [],
  );

  useEffect(() => {
    if (!gymId) return;
    setLoading(true);
    Promise.all([findGymSchedule(gymId).then(setSchedule), loadBlocks(gymId)])
      .catch((error) => message.error(getApiErrorMessage(error, "Não foi possível carregar o funcionamento.")))
      .finally(() => setLoading(false));
  }, [gymId, loadBlocks, message]);

  const run = useCallback(
    async (task: () => Promise<unknown>, success: string) => {
      setBusy(true);
      try {
        await task();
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

  const handleSaveHours = (hours: WeeklyHour[]) => run(async () => setSchedule(await updateWeeklyHours(gymId!, hours)), "Funcionamento atualizado.");

  const handleSaveException = ({ tipo, date, opens, closes, reason }: ExcecaoFormValues) => {
    if (tipo === "block") {
      const payload = { gymId: gymId!, date, start: formatTime(opens), end: formatTime(closes), title: reason.trim() || "Bloqueio de horário", notes: "" };
      return run(async () => {
        await createReservation("BLOCK", payload);
        await loadBlocks(gymId!);
      }, "Bloqueio cadastrado.");
    }
    const closed = tipo === "closed";
    const exception = { date, reason, closed, opens: closed ? null : opens, closes: closed ? null : closes };
    return run(async () => setSchedule(await saveDateException(gymId!, exception)), "Exceção salva.");
  };

  const handleDeleteException = (exceptionId: string) =>
    run(async () => setSchedule(await deleteDateException(gymId!, exceptionId)), "Exceção removida.");

  const handleReleaseBlock = (blockId: string) =>
    run(async () => {
      await cancelReservation("BLOCK", blockId);
      await loadBlocks(gymId!);
    }, "Bloqueio liberado.");

  return {
    gyms,
    gymId,
    schedule,
    blocks,
    loading,
    busy,
    handleSelectGym: (id: string) => setSearchParams({ ginasio: id }),
    handleSaveHours,
    handleSaveException,
    handleDeleteException,
    handleReleaseBlock,
  };
}
