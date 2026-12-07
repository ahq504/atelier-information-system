import { AtelierService } from './AtelierService';
import { resources } from '../atelier/resources';

export class AppointmentService extends AtelierService {
  constructor() { super(resources.Appointment); }
}
