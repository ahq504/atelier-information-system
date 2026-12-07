import { Resource, resources } from '../atelier/resources';

// Only explicitly declared fields are exposed; no ORM internals or inverse relations.
export class AtelierResponseDTO {
  constructor(resource: Resource, entity: any, includeRelations = true) {
    const output: any = this;
    resource.keys.forEach(key => { output[key] = entity[key]; });
    resource.fields.forEach(field => {
      const value = entity[field.name];
      output[field.name] = value != null && ['money', 'positive'].includes(field.kind) ? Number(value) : value;
    });
    if (includeRelations) {
      Object.keys(resource.relations).forEach(key => {
        const related = entity[key];
        output[key] = related ? new AtelierResponseDTO(resources[resource.relations[key]], related, false) : null;
      });
    }
  }
}
