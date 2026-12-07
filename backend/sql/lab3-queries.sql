-- 1. Витратні матеріали для замовлення вказаного клієнта на задану дату.
-- psql -v client_id=1 -v order_date=2026-12-05 -f lab3-queries.sql
-- Ідентифікатор клієнта однозначний навіть для клієнтів з однаковими іменами.
SELECT c.client_name, o.order_id, o.order_date, m.material_name,
       om.quantity, m.material_unit, om.unit_price, om.quantity * om.unit_price AS total
FROM orders o JOIN client c ON c.client_id=o.client_id
JOIN order_material om ON om.order_id=o.order_id
JOIN material m ON m.material_id=om.material_id
WHERE c.client_id = :'client_id'::integer AND o.order_date = :'order_date'::date
ORDER BY o.order_id, m.material_id;

-- 2. Кількість замовлень на пошив за останній місяць для кожного майстра,
-- включаючи майстрів без замовлень.
SELECT e.employee_id, e.employee_name, COUNT(s.service_id) AS order_count
FROM employee e LEFT JOIN orders o ON o.employee_id=e.employee_id
 AND o.order_date >= CURRENT_DATE - INTERVAL '1 month' AND o.order_date <= CURRENT_DATE
LEFT JOIN service s ON s.service_id=o.service_id AND s.service_type='пошив'
WHERE e.employee_position='майстер'
GROUP BY e.employee_id,e.employee_name ORDER BY order_count DESC,e.employee_id;

-- 3. Дані про примірки вказаного клієнта.
SELECT c.client_name,o.order_id,f.fitting_date,f.fitting_time,e.employee_name AS tailor
FROM fitting f JOIN orders o ON o.order_id=f.order_id
JOIN client c ON c.client_id=o.client_id
JOIN employee e ON e.employee_id=f.employee_id
WHERE c.client_id = :'client_id'::integer ORDER BY f.fitting_date,f.fitting_time,f.fitting_id;
