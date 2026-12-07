import { AtelierService } from './AtelierService';
import { resources } from '../atelier/resources';

export class ClientService extends AtelierService {
  constructor() { super(resources.Client); }
}
