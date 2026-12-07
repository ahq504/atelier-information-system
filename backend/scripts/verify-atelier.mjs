import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const file = new URL('../postman/Atelier.postman_collection.json', import.meta.url);
const collection = JSON.parse(await readFile(file, 'utf8'));
const variables = {
  baseUrl: process.env.ATELIER_API_URL || 'http://localhost:4000/v1',
  email: process.env.ATELIER_EMAIL,
  password: process.env.ATELIER_PASSWORD,
  runId: String(Date.now()).slice(-9),
  testDate: new Date().toISOString().slice(0, 10),
};
assert(variables.email && variables.password, 'Set ATELIER_EMAIL and ATELIER_PASSWORD.');
const clientKeys = {
  clients: ['client_id'], employees: ['employee_id'], services: ['service_id'], materials: ['material_id'],
  orders: ['order_id'], 'order-materials': ['order_id', 'material_id'],
  fittings: ['fitting_id'], appointments: ['appointment_id'],
};
const created = new Map();

function interpolate(value) {
  return value.replace(/\{\{([^}]+)\}\}/g, (_, key) => {
    assert(Object.hasOwn(variables, key), `Missing collection variable ${key}`);
    const value = String(variables[key]);
    return ['email', 'password'].includes(key) ? JSON.stringify(value).slice(1, -1) : value;
  });
}

async function request(method, url, body) {
  return fetch(url, {
    method,
    headers: {
      ...(variables.token ? { Authorization: `Bearer ${variables.token}` } : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body,
    signal: AbortSignal.timeout(10000),
  });
}

async function run(items) {
  for (const item of items) {
    if (item.item) {
      await run(item.item);
      continue;
    }
    const { method, url, body } = item.request;
    const target = interpolate(url);
    const response = await request(method, target, body && interpolate(body.raw));
    const expected = Number(item.event[0].script.exec[0].match(/HTTP (\d+)/)[1]);
    assert.equal(response.status, expected, `${method} ${new URL(target).pathname}`);
    const path = target.slice(variables.baseUrl.length).split('?')[0];
    const [, resource, id] = path.split('/');
    const { data } = response.status === 204 ? {} : await response.json();
    if (path === '/auth/login') variables.token = data.replace(/^(?:Bearer\s+)+/i, '');
    if (method === 'POST' && expected === 201) {
      const rowId = clientKeys[resource].map(key => data[key]).join('-');
      variables[`${resource}Id`] = rowId;
      created.set(resource, rowId);
    }
    if (method === 'DELETE' && expected === 204) created.delete(resource);
    if (method === 'GET' && expected === 200) {
      if (!id) assert(Array.isArray(data));
      if (resource === 'orders' && id) {
        assert.equal(data.client.client_id, Number(variables.clientsId));
        assert.equal(data.employee.employee_id, Number(variables.employeesId));
        assert.equal(data.service.service_id, Number(variables.servicesId));
      }
      if (path === '/reports/materials') {
        assert.equal(data.length, 1);
        assert.equal(Number(data[0].total), 225);
      }
      if (path === '/reports/workload') {
        assert.equal(data.find(row => row.employee_id === Number(variables.employeesId))?.order_count, 1);
      }
      if (path === '/reports/fittings') {
        assert.equal(data.length, 1);
        assert.equal(data[0].fitting_time, '11:30:00');
      }
    }
    console.log(`${response.status} ${method} ${path}`);
  }
}

try {
  const anonymous = await request('GET', `${variables.baseUrl}/clients`);
  assert.equal(anonymous.status, 401);
  console.log('401 GET /clients (anonymous)');
  await run(collection.item);
} finally {
  for (const [resource, id] of [...created].reverse()) {
    try {
      const response = await request('DELETE', `${variables.baseUrl}/${resource}/${id}`);
      if (response.status !== 204 && response.status !== 404) throw new Error(String(response.status));
    } catch (error) {
      console.error(`Cleanup failed for ${resource}/${id}: ${error.message}`);
      process.exitCode = 1;
    }
  }
}
