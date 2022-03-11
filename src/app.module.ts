import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './modules/prisma';
import { RoleModule } from './modules/role';
import { UserModule } from './modules/user';
import { AuthModule } from './modules/auth';
import { CoreModule } from './modules/core';
import { DistrikModule } from './modules/distrik';
import { KampungModule } from './modules/kampung';
import { PasienModule } from './modules/pasien';
import { PasienAnakModule } from './modules/pasien-anak';
import { SpesialisModule } from './modules/spesialis';
import { PoliklinikModule } from './modules/poliklinik';
import { DokterModule } from './modules/dokter';
import { JadwalPraktekModule } from './modules/jadwal-praktek';
import { KapasitasAntrianModule } from './modules/kapasitas-antrian';
import { PasienAntrianModule } from './modules/pasien-antrian';
import { HasilPeriksaModule } from './modules/hasil-periksa';
import { DiagnosaModule } from './modules/diagnosa';
import { ResepObatModule } from './modules/resep-obat';
import { CaslModule } from './modules/casl';

@Module({
  imports: [
    CoreModule,
    PrismaModule,
    RoleModule,
    UserModule,
    AuthModule,
    DistrikModule,
    KampungModule,
    PasienModule,
    PasienAnakModule,
    SpesialisModule,
    PoliklinikModule,
    DokterModule,
    JadwalPraktekModule,
    KapasitasAntrianModule,
    PasienAntrianModule,
    HasilPeriksaModule,
    DiagnosaModule,
    ResepObatModule,
    CaslModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
