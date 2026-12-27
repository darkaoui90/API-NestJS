import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { EventsModule } from './events/events.module';
import { ReservationsModule } from './reservations/reservations.module';

@Module({
  imports: [
    // Charge les variables d'environnement (.env) et les rend disponibles partout.
    ConfigModule.forRoot({ isGlobal: true }),

    // Connexion MongoDB configuree a partir de la variable MONGODB_URI.
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.get<string>(
          'MONGODB_URI',
          'mongodb://localhost:27017/billetterie',
        ),
      }),
    }),

    EventsModule,
    ReservationsModule,
  ],
})
export class AppModule {}
