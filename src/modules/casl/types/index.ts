import { PrismaAbility, Subjects } from '@casl/prisma';
import {
  Role,
  User,
  Spesialis,
  Poliklinik,
  Dokter,
  JadwalPraktek,
  KapasitasAntrian,
  Distrik,
  Kampung,
  Alamat,
  Pasien,
  PasienAnak,
  PasienAntrian,
  ResepObat,
  Diagnosa,
  HasilPeriksa,
  AccessToken,
  RefreshToken,
} from '@prisma/client';

export type PureAppSubject = {
  Role: Role;
  User: User;
  Spesialis: Spesialis;
  Poliklinik: Poliklinik;
  Dokter: Dokter;
  JadwalPraktek: JadwalPraktek;
  KapasitasAntrian: KapasitasAntrian;
  Distrik: Distrik;
  Kampung: Kampung;
  Alamat: Alamat;
  Pasien: Pasien;
  PasienAnak: PasienAnak;
  PasienAntrian: PasienAntrian;
  ResepObat: ResepObat;
  Diagnosa: Diagnosa;
  HasilPeriksa: HasilPeriksa;
  AccessToken: AccessToken;
  RefreshToken: RefreshToken;
};

export type AppAbility = PrismaAbility<[string, Subjects<PureAppSubject>]>;
