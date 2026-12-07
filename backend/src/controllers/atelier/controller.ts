import { Request, Response, NextFunction } from 'express';
import { AtelierService } from '../../services/AtelierService';
import { AtelierResponseDTO } from '../../dto/AtelierResponseDTO';
import { CustomError } from '../../utils/response/custom-error/CustomError';

const wrap = (handler: (req: Request, res: Response) => Promise<any>) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try { await handler(req, res); }
    catch (error) {
      const code = error.code || (error.driverError && error.driverError.code);
      if (['23505', '23503'].includes(code)) return next(new CustomError(409, 'General', 'Duplicate value or related record conflict'));
      if (['23514', '23502', '22P02'].includes(code)) return next(new CustomError(400, 'Validation', 'Database constraint violation'));
      return next(error);
    }
    return undefined;
  };

export function createController(service: AtelierService) {
  const dto = (item: any) => new AtelierResponseDTO(service.resource, item);
  return {
    list: wrap(async (_req, res) => res.json({ message: 'Records listed.', data: (await service.findAll()).map(dto) })),
    show: wrap(async (req, res) => res.json({ message: 'Record found.', data: dto(await service.findOne(req.params.id)) })),
    create: wrap(async (req, res) => res.status(201).json({ message: 'Record created.', data: dto(await service.create(req.body)) })),
    update: wrap(async (req, res) => res.json({ message: 'Record updated.', data: dto(await service.update(req.params.id, req.body)) })),
    remove: wrap(async (req, res) => { await service.remove(req.params.id); return res.status(204).send(); }),
  };
}
