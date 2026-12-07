import { Request, Response, NextFunction } from 'express';
import validator from 'validator';
const { isEmail, isISO8601, isFloat } = validator;
import { Resource } from '../../../atelier/resources';
import { CustomError } from '../../../utils/response/custom-error/CustomError';

export function validateAtelier(resource: Resource, partial = false) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const fail = (message: string) => next(new CustomError(400, 'Validation', message));
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) return fail('JSON object required');
    const output: any = {};
    for (const field of resource.fields) {
      const value = req.body[field.name];
      if (partial && resource.keys.includes(field.name)) continue;
      if (value === undefined) {
        if (!partial && field.required) return fail(field.name + ' is required');
        continue;
      }
      if (value === null && field.nullable) { output[field.name] = null; continue; }
      const kind = field.kind;
      let valid = false;
      if (kind === 'id') valid = typeof value === 'number' && Number.isInteger(value) && value > 0 && value <= 2147483647;
      else if (kind === 'money' || kind === 'positive') valid = typeof value === 'number' && Number.isFinite(value) && isFloat(String(value), { min: kind === 'positive' ? 0.01 : 0, max: 99999999.99 }) && /^\d+(\.\d{1,2})?$/.test(String(value));
      else if (kind === 'date') valid = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && isISO8601(value, { strict: true });
      else if (kind === 'time') valid = typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(value);
      else if (kind.startsWith('enum:')) valid = typeof value === 'string' && kind.slice(5).split('|').includes(value);
      else if (kind.startsWith('email:')) valid = typeof value === 'string' && value.length <= Number(kind.slice(6)) && isEmail(value);
      else if (kind.startsWith('str:')) valid = typeof value === 'string' && value.trim().length > 0 && value.length <= Number(kind.slice(4));
      else if (kind === 'text') valid = typeof value === 'string';
      if (!valid) return fail('Invalid field: ' + field.name);
      output[field.name] = typeof value === 'string' ? value.trim() : value;
    }
    if (Object.keys(output).length === 0) return fail('No valid fields supplied');
    req.body = output;
    return next();
  };
}
