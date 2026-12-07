import { AtelierService } from './AtelierService';
import { resources } from '../atelier/resources';

export class AtelierOrderService extends AtelierService {
  constructor() { super(resources.AtelierOrder); }
}
