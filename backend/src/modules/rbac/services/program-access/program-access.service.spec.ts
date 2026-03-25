import { Test, TestingModule } from '@nestjs/testing';
import { ProgramAccessService } from './program-access.service';

describe('ProgramAccessService', () => {
  let service: ProgramAccessService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProgramAccessService],
    }).compile();

    service = module.get<ProgramAccessService>(ProgramAccessService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
