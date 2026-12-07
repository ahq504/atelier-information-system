import { AtelierService } from './AtelierService';
import { resources } from '../atelier/resources';

export class EmployeeService extends AtelierService {
  constructor() { super(resources.Employee); }
}
