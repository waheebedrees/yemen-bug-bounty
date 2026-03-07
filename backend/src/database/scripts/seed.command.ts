import { Command, CommandRunner } from 'nest-commander';
import { Injectable } from '@nestjs/common';
import { SeederService } from '../seeders/seeder.service';

@Injectable()
@Command({ name: 'db:seed', description: 'Seed database with initial data' })
export class SeedCommand extends CommandRunner {
  constructor(private readonly seederService: SeederService) {
    super();
  }

  async run(): Promise<void> {
    await this.seederService.seed();
  }
}
