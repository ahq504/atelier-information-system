import { AtelierService } from './AtelierService';
import { resources } from '../atelier/resources';

export class OrderMaterialService extends AtelierService {
  constructor() { super(resources.OrderMaterial); }
}
