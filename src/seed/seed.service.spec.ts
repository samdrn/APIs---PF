import { Role } from '../common/enums/role.enum';
import { SeedService } from './seed.service';

describe('SeedService', () => {
  const admin = { id: 'admin-id', role: Role.ADMIN };
  const doctor = { id: 'doctor-id', role: Role.DOCTOR };

  let usersService: any;
  let patientsService: any;
  let appointmentsService: any;
  let consultationsService: any;
  let inventoryService: any;
  let prescriptionsService: any;
  let service: SeedService;

  beforeEach(() => {
    usersService = {
      ensureSeedUser: jest
        .fn()
        .mockResolvedValueOnce(admin)
        .mockResolvedValueOnce(doctor)
        .mockResolvedValue({ id: 'staff-id' }),
    };
    patientsService = { seedPatients: jest.fn() };
    appointmentsService = { seedAppointments: jest.fn() };
    consultationsService = { seedConsultations: jest.fn() };
    inventoryService = { seedInventory: jest.fn() };
    prescriptionsService = { seedPrescriptions: jest.fn() };

    service = new SeedService(
      usersService,
      patientsService,
      appointmentsService,
      consultationsService,
      inventoryService,
      prescriptionsService,
    );
  });

  it('ejecuta el seed completo en orden de negocio', async () => {
    await expect(service.executeSeed()).resolves.toEqual({
      message: 'Seed ejecutado correctamente',
    });

    expect(usersService.ensureSeedUser).toHaveBeenCalledTimes(4);
    expect(patientsService.seedPatients).toHaveBeenCalledWith(admin);
    expect(appointmentsService.seedAppointments).toHaveBeenCalledWith(doctor);
    expect(consultationsService.seedConsultations).toHaveBeenCalledWith(doctor);
    expect(inventoryService.seedInventory).toHaveBeenCalled();
    expect(prescriptionsService.seedPrescriptions).toHaveBeenCalled();
  });

  it('expone metodos internos de seed por modulo', async () => {
    await service.seedPatients(admin as any);
    await service.seedAppointments(doctor as any);
    await service.seedConsultations(doctor as any);
    await service.seedInventory();
    await service.seedPrescriptions();

    expect(patientsService.seedPatients).toHaveBeenCalledWith(admin);
    expect(appointmentsService.seedAppointments).toHaveBeenCalledWith(doctor);
    expect(consultationsService.seedConsultations).toHaveBeenCalledWith(doctor);
    expect(inventoryService.seedInventory).toHaveBeenCalled();
    expect(prescriptionsService.seedPrescriptions).toHaveBeenCalled();
  });
});
