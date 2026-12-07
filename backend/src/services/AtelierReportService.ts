import { getConnection } from 'typeorm';

export class AtelierReportService {
  materials(clientId: number, date: string) {
    return getConnection().query(`
      SELECT c.client_name, o.order_id, o.order_date::text, m.material_name,
             om.quantity, m.material_unit, om.unit_price,
             om.quantity * om.unit_price AS total
      FROM orders o
      JOIN client c ON c.client_id = o.client_id
      JOIN order_material om ON om.order_id = o.order_id
      JOIN material m ON m.material_id = om.material_id
      WHERE o.client_id = $1 AND o.order_date = $2::date
      ORDER BY o.order_id, m.material_id
    `, [clientId, date]);
  }

  workload() {
    return getConnection().query(`
      SELECT e.employee_id, e.employee_name, COUNT(s.service_id)::integer AS order_count
      FROM employee e
      LEFT JOIN orders o ON o.employee_id = e.employee_id
        AND o.order_date BETWEEN CURRENT_DATE - INTERVAL '1 month' AND CURRENT_DATE
      LEFT JOIN service s ON s.service_id = o.service_id AND s.service_type = 'пошив'
      WHERE e.employee_position = 'майстер'
      GROUP BY e.employee_id, e.employee_name
      ORDER BY order_count DESC, e.employee_id
    `);
  }

  fittings(clientId: number) {
    return getConnection().query(`
      SELECT c.client_name, o.order_id, f.fitting_date::text, f.fitting_time, e.employee_name AS tailor
      FROM fitting f
      JOIN orders o ON o.order_id = f.order_id
      JOIN client c ON c.client_id = o.client_id
      JOIN employee e ON e.employee_id = f.employee_id
      WHERE o.client_id = $1
      ORDER BY f.fitting_date, f.fitting_time, f.fitting_id
    `, [clientId]);
  }
}
