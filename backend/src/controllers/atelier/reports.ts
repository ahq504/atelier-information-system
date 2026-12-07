import { Request, Response, NextFunction } from 'express';
import validator from 'validator';
import { AtelierReportService } from '../../services/AtelierReportService';
import { CustomError } from '../../utils/response/custom-error/CustomError';

const service = new AtelierReportService();

function readClientId(req: Request) {
  const value = req.query.clientId;
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value) || Number(value) > 2147483647) {
    throw new CustomError(400, 'Validation', 'Invalid clientId');
  }
  return Number(value);
}

function report(load: (req: Request) => Promise<unknown>) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json({ message: 'Report generated.', data: await load(req) });
    } catch (error) {
      next(error);
    }
  };
}

export const materials = report((req) => {
  const clientId = readClientId(req);
  const date = req.query.date;
  if (typeof date !== 'string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(date) || !validator.isISO8601(date, { strict: true })) {
    throw new CustomError(400, 'Validation', 'Invalid date');
  }
  return service.materials(clientId, date);
});
export const workload = report(() => service.workload());
export const fittings = report((req) => service.fittings(readClientId(req)));
