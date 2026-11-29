import { Router } from "express";
import { ensurePermission } from "@/shared/infra/http/middleware/ensurePermission";
import { Permissions } from "@/modules/permission_groups/domain/enums/Permissions";
import { ReservationKind } from "@/modules/reservations/domain/enums/ReservationKind";
import { ReservationController } from "../controllers/ReservationController";

const reservationController = new ReservationController();

function reservationRoutes(kind: ReservationKind) {
  const routes = Router();

  routes.use((_request, response, next) => {
    response.locals.kind = kind;
    next();
  });
  if (kind === ReservationKind.BLOCK) routes.use(ensurePermission(Permissions.FUNCIONAMENTO_CONFIGURAR));
  else {
    routes.get("/availability/days", reservationController.availableDays);
    routes.get("/availability", reservationController.availability);
    routes.get("/week", reservationController.week);
    routes.get("/day", reservationController.day);
    routes.get("/calendar", reservationController.calendar);
  }

  routes.get("/", reservationController.findAll);
  routes.post("/", reservationController.create);
  routes.get("/:id", reservationController.findById);
  routes.put("/:id", reservationController.update);
  routes.patch("/:id/cancel", reservationController.cancel);
  routes.get("/:id/history", reservationController.history);

  return routes;
}

const bookingRoutes = reservationRoutes(ReservationKind.BOOKING);
const blockRoutes = reservationRoutes(ReservationKind.BLOCK);

export { blockRoutes, bookingRoutes };
