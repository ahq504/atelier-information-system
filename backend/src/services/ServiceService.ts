import { AtelierService } from './AtelierService';
import { resources } from '../atelier/resources';

export class ServiceService extends AtelierService {
  constructor() { super(resources.Service); }
}
