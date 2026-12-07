import { getRepository } from 'typeorm';
import { Resource, resources } from '../atelier/resources';
import { CustomError } from '../utils/response/custom-error/CustomError';

export class AtelierService {
  constructor(public readonly resource: Resource) {}
  private get repository() { return getRepository(this.resource.target); }
  private get relations() { return Object.keys(this.resource.relations); }
  private key(id: string) {
    const parts = id.split('-');
    if (parts.length !== this.resource.keys.length || parts.some(p => !/^[1-9]\d*$/.test(p) || Number(p) > 2147483647)) {
      throw new CustomError(400, 'Validation', 'Invalid ID');
    }
    const where: { [key: string]: number } = {};
    this.resource.keys.forEach((key, index) => { where[key] = Number(parts[index]); });
    return where;
  }
  async findAll() {
    const order: any = {};
    this.resource.keys.forEach(key => { order[key] = 'ASC'; });
    return this.repository.find({ relations: this.relations, order });
  }
  async findOne(id: string) {
    const item = await this.repository.findOne({ where: this.key(id), relations: this.relations });
    if (!item) throw new CustomError(404, 'General', 'Record not found');
    return item;
  }
  private async checkBusinessRules(data: any) {
    if (this.resource === resources.AtelierOrder || this.resource === resources.Fitting) {
      const employee = await getRepository(resources.Employee.target).findOne(data.employee_id);
      if (!employee || employee.employee_position !== 'майстер') {
        throw new CustomError(400, 'Validation', 'Assigned employee must be a tailor');
      }
    }
    if (this.resource === resources.AtelierOrder && data.order_deadline < data.order_date) {
      throw new CustomError(400, 'Validation', 'Deadline must not precede the order date');
    }
  }
  async create(data: any) {
    await this.checkBusinessRules(data);
    if (this.resource.keys.length > 1) {
      const id = this.resource.keys.map(k => data[k]).join('-');
      if (await this.repository.findOne({ where: this.key(id) })) throw new CustomError(409, 'General', 'Record already exists');
    }
    const item = await this.repository.save(this.repository.create(data) as any);
    return this.findOne(this.resource.keys.map(key => item[key]).join('-'));
  }
  async update(id: string, data: any) {
    const old = await this.findOne(id);
    const merged = { ...old, ...data };
    await this.checkBusinessRules(merged);
    await this.repository.update(this.key(id), data);
    return this.findOne(id);
  }
  async remove(id: string) {
    await this.findOne(id);
    await this.repository.delete(this.key(id));
  }
}
