import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';

import { AppModule } from '../src/app.module';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter';

describe('Flujo clinico integrado (e2e)', () => {
  let app: INestApplication<App>;
  let server: App;

  let adminToken: string;
  let doctorToken: string;
  let receptionistToken: string;
  let nurseToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());

    await app.init();
    server = app.getHttpServer();

    await request(server)
      .post('/seed')
      .set('x-seed-secret', process.env.SEED_SECRET ?? 'dev-seed-secret')
      .expect(201);

    adminToken = await login('admin@clinica.com', 'Admin123*');
    doctorToken = await login('doctor@clinica.com', 'Doctor123*');
    receptionistToken = await login('recepcion@clinica.com', 'Recepcion123*');
    nurseToken = await login('enfermeria@clinica.com', 'Enfermeria123*');
  });

  afterAll(async () => {
    await app.close();
  });

  async function login(email: string, password: string): Promise<string> {
    const response = await request(server)
      .post('/auth/login')
      .send({ email, password })
      .expect(201);

    expect(response.body.accessToken).toBeDefined();

    return response.body.accessToken;
  }

  function bearer(token: string) {
    return { Authorization: `Bearer ${token}` };
  }

  it('admin consulta usuarios, pacientes y expediente clinico consolidado', async () => {
    const adminsResponse = await request(server)
      .get('/users/admins')
      .set(bearer(adminToken))
      .expect(200);

    expect(adminsResponse.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ email: 'admin@clinica.com' }),
      ]),
    );

    const patientsResponse = await request(server)
      .get('/patients')
      .set(bearer(adminToken))
      .expect(200);

    expect(patientsResponse.body.length).toBeGreaterThan(0);

    const patientId = patientsResponse.body[0].id;

    const recordResponse = await request(server)
      .get(`/patients/${patientId}/clinical-record`)
      .set(bearer(adminToken))
      .expect(200);

    expect(recordResponse.body.patient.id).toBe(patientId);
    expect(recordResponse.body.timeline).toEqual(expect.any(Array));
  });

  it('doctor ve datos clinicos permitidos y recepcion no ve expediente', async () => {
    const patientsResponse = await request(server)
      .get('/patients')
      .set(bearer(doctorToken))
      .expect(200);

    expect(patientsResponse.body.length).toBeGreaterThan(0);

    const patientId = patientsResponse.body[0].id;

    await request(server)
      .get(`/patients/${patientId}/clinical-record`)
      .set(bearer(doctorToken))
      .expect(200);

    await request(server)
      .get(`/patients/${patientId}/clinical-record`)
      .set(bearer(receptionistToken))
      .expect(403);
  });

  it('valida CIE-10 formal antes de crear consultas', async () => {
    const appointmentsResponse = await request(server)
      .get('/appointments')
      .set(bearer(adminToken))
      .expect(200);

    const confirmedAppointment = appointmentsResponse.body.find(
      (appointment) => appointment.status === 'CONFIRMED',
    );

    expect(confirmedAppointment).toBeDefined();

    await request(server)
      .post('/consultations')
      .set(bearer(adminToken))
      .send({
        diagnostic: 'AA00',
        comments: 'Codigo invalido para probar validacion CIE-10',
        suggestedNext: '2030-01-01T15:00:00.000Z',
        patientId: confirmedAppointment.patient.id,
        doctorId: confirmedAppointment.doctor.id,
        appointmentId: confirmedAppointment.id,
      })
      .expect(400);
  });

  it('enfermeria accede a citas e inventario, pero no a recetas clinicas', async () => {
    await request(server)
      .get('/appointments')
      .set(bearer(nurseToken))
      .expect(200);

    await request(server)
      .get('/inventory/medications')
      .set(bearer(nurseToken))
      .expect(200);

    await request(server)
      .get('/prescriptions')
      .set(bearer(nurseToken))
      .expect(403);
  });
});
