BEGIN;
DO $$ BEGIN
 IF EXISTS (SELECT 1 FROM client) OR EXISTS (SELECT 1 FROM employee) OR EXISTS (SELECT 1 FROM service) OR EXISTS (SELECT 1 FROM material) THEN
   RAISE EXCEPTION 'Demo seed requires empty atelier tables';
 END IF;
END $$;
INSERT INTO client (client_name, client_phone, client_email)
SELECT n, '097' || lpad(i::text,7,'0'), 'client' || i || '@example.com'
FROM unnest(ARRAY['Іван Петренко','Олена Коваль','Андрій Шевченко','Наталя Бондар','Сергій Мельник','Ірина Романенко','Павло Іванчук','Катерина Нікітюк','Олексій Тимошенко','Владислава Гнатюк','Юрій Савчук','Анастасія Лисенко','Марко Дяченко','Ольга Ткаченко','Богдан Жук']) WITH ORDINALITY AS x(n,i);
INSERT INTO employee (employee_name, employee_position, employee_phone, salary)
SELECT n, CASE WHEN i=1 THEN 'адміністратор' WHEN i IN (5,8,10,13) THEN 'менеджер' ELSE 'майстер' END, '095' || lpad(i::text,7,'0'), 15000 + i * 200
FROM unnest(ARRAY['Марія Донець','Олег Савчук','Світлана Луценко','Ігор Клименко','Тетяна Іванова','Руслан Дубовий','Валерія Остапчук','Євген Гончар','Оксана Ревчук','Денис Король','Дарина Колісник','Арсен Білан','Вікторія Синельник','Антон Мирний','Ганна Соловей']) WITH ORDINALITY AS x(n,i);
INSERT INTO service (service_name, service_description, service_price, service_type) VALUES
('Пошив сукні','Індивідуальний пошив вечірньої сукні',2500,'пошив'),
('Пошив костюма','Класичний чоловічий костюм',3000,'пошив'),
('Пошив спідниці','Літня спідниця з льону',1200,'пошив'),
('Ремонт джинсів','Заміна блискавки або латка',400,'ремонт'),
('Підшив штор','Обрізка та підшив готових штор',600,'ремонт'),
('Індивідуальний дизайн','Створення ескізу',800,'інше');
INSERT INTO material (material_name,material_type,material_unit,material_price,stock) VALUES
('Атлас чорний','тканина','м',150,100),('Блискавка металева','фурнітура','шт',20,300),('Гудзики дерев’яні','фурнітура','шт',5,200),('Шовк червоний','тканина','м',200,80),('Льон білий','тканина','м',120,150),('Флізелін','допоміжний','м',30,250),('Гума еластична','фурнітура','м',10,100),('Тасьма декоративна','декор','м',25,90),('Шифон синій','тканина','м',180,110),('Замок потайний','фурнітура','шт',15,200),('Бавовна рожева','тканина','м',100,130),('Мереживо','декор','м',40,85),('Підкладка','тканина','м',90,160),('Сатин білий','тканина','м',140,95),('Кнопки металеві','фурнітура','шт',3,500);
WITH c AS (SELECT client_id,row_number() OVER(ORDER BY client_id) AS n FROM client),
 e AS (SELECT employee_id,row_number() OVER(ORDER BY employee_id) AS n FROM employee WHERE employee_position='майстер'),
 s AS (SELECT service_id,row_number() OVER(ORDER BY service_id) AS n FROM service)
INSERT INTO orders(client_id,employee_id,service_id,order_date,order_deadline,order_status,order_comments)
SELECT c.client_id,e.employee_id,s.service_id,CURRENT_DATE - i,CURRENT_DATE-i+14,
 (ARRAY['прийнято','в роботі','готово','видано'])[1+(i%4)],'Тестове замовлення '||i
FROM generate_series(1,15) AS g(i) JOIN c ON c.n=i JOIN e ON e.n=1+(i-1)%10 JOIN s ON s.n=1+(i-1)%6;
WITH o AS (SELECT order_id,row_number() OVER(ORDER BY order_id) AS n FROM orders),
 m AS (SELECT material_id,material_unit,material_price,row_number() OVER(ORDER BY material_id) AS n FROM material)
INSERT INTO order_material(order_id,material_id,quantity,unit_price)
SELECT o.order_id,m.material_id,CASE WHEN m.material_unit='шт' THEN 2 ELSE 1.5 END,m.material_price
FROM o JOIN m ON m.n=o.n OR m.n=1+o.n%15;
INSERT INTO fitting(order_id,employee_id,fitting_date,fitting_time)
SELECT order_id,employee_id,order_date+2,TIME '10:00' + ((order_id%8)*INTERVAL '1 hour') FROM orders;
INSERT INTO appointment(client_id,appointment_date,appointment_time,appointment_status,appointment_comments)
SELECT client_id,CURRENT_DATE+(client_id%10),TIME '09:00'+((client_id%8)*INTERVAL '1 hour'),'заплановано','Первинна консультація' FROM client;
COMMIT;
