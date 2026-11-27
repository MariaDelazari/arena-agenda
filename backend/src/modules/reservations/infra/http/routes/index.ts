import { Router } from "express";
import { ensureAdmin } from "../../../../../shared/infra/http/middleware/ensureAdmin";
import { ReservationKind } from "../../../domain/enums/ReservationKind";
import { ReservationController } from "../controllers/ReservationController";

const reservationController = new ReservationController();

function reservationRoutes(kind: ReservationKind) {
  const routes = Router();

  routes.use((_request, response, next) => {
    response.locals.kind = kind;
    next();
  });
  if (kind === ReservationKind.BLOCK) routes.use(ensureAdmin);
  else routes.get("/availability", reservationController.availability);

  routes.get("/", reservationController.findAll);
  routes.post("/", reservationController.create);
  routes.get("/:id", reservationController.findById);
  routes.put("/:id", reservationController.update);
  routes.patch("/:id/cancel", reservationController.cancel);
  routes.get("/:id/history", reservationController.history);

  return routes;
}

/** Reservas dos usuários. */
const bookingRoutes = reservationRoutes(ReservationKind.BOOKING);
/** Bloqueios administrativos de horários. */
const blockRoutes = reservationRoutes(ReservationKind.BLOCK);

export { blockRoutes, bookingRoutes };
