import { AtelierService } from './AtelierService';
import { resources } from '../atelier/resources';

export class FittingService extends AtelierService {
  constructor() { super(resources.Fitting); }
}
