import { Module } from '@nestjs/common';
import { PackRepositoryModule } from '../pack/repositories/pack-repository.module';
import { PrismaClsModule } from '../prisma/prisma-cls.module';
import { WorldLocationModule } from '../world-location/world-location.module';
import { AdminGuessObjectController } from './controllers/guess-object.admin.controller';
import { PublicGuessObjectController } from './controllers/guess-object.public.controller';
import { GuessObjectService } from './guess-object.service';
import { GuessObjectImageVerifier } from './guess-object-image.verifier';
import { GUESS_OBJECT_REPOSITORY } from './repositories/guess-object.repository';
import { PrismaGuessObjectRepository } from './repositories/prisma-guess-object.repository';

@Module({
  imports: [PrismaClsModule, WorldLocationModule, PackRepositoryModule],
  controllers: [PublicGuessObjectController, AdminGuessObjectController],
  providers: [
    GuessObjectService,
    GuessObjectImageVerifier,
    {
      provide: GUESS_OBJECT_REPOSITORY,
      useClass: PrismaGuessObjectRepository,
    },
  ],
  exports: [GuessObjectService],
})
export class GuessObjectModule {}
