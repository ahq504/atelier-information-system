import { Router } from 'express';
import { checkJwt } from '../../middleware/checkJwt';
import { checkRole } from '../../middleware/checkRole';
import { validateAtelier } from '../../middleware/validation/atelier/validateAtelier';
import { createController } from '../../controllers/atelier/controller';
import * as reports from '../../controllers/atelier/reports';
import { ClientService } from '../../services/ClientService';
import { EmployeeService } from '../../services/EmployeeService';
import { ServiceService } from '../../services/ServiceService';
import { MaterialService } from '../../services/MaterialService';
import { AtelierOrderService } from '../../services/AtelierOrderService';
import { OrderMaterialService } from '../../services/OrderMaterialService';
import { FittingService } from '../../services/FittingService';
import { AppointmentService } from '../../services/AppointmentService';

const router = Router();
router.use(checkJwt, checkRole(['ADMINISTRATOR']));
router.get('/reports/materials', reports.materials);
router.get('/reports/workload', reports.workload);
router.get('/reports/fittings', reports.fittings);
const services = [new ClientService(), new EmployeeService(), new ServiceService(), new MaterialService(), new AtelierOrderService(), new OrderMaterialService(), new FittingService(), new AppointmentService()];
for (const service of services) {
  const controller = createController(service);
  const path = '/' + service.resource.path;
  router.get(path, controller.list);
  router.get(path + '/:id', controller.show);
  router.post(path, validateAtelier(service.resource), controller.create);
  router.patch(path + '/:id', validateAtelier(service.resource, true), controller.update);
  router.put(path + '/:id', validateAtelier(service.resource, true), controller.update);
  router.delete(path + '/:id', controller.remove);
}
export default router;
