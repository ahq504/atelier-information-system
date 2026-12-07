import { AtelierService } from './AtelierService';
import { resources } from '../atelier/resources';

export class MaterialService extends AtelierService {
  constructor() { super(resources.Material); }
}
