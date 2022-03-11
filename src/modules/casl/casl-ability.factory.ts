import {
  AbilityBuilder,
  AbilityClass,
  ExtractSubjectType,
} from '@casl/ability';
import { PrismaAbility, Subjects } from '@casl/prisma';
import { ForbiddenException, Injectable } from '@nestjs/common';
import { Role, User } from '@prisma/client';
import { Action, Role as RoleEnum } from '../../common/enums';
import { PrismaService } from '../prisma';
import { AppAbility, PureAppSubject } from './types';

@Injectable()
export class CaslAbilityFactory {
  constructor(private readonly prismaService: PrismaService) {}

  async defineAbility(user: User) {
    const AppAbility = PrismaAbility as AbilityClass<AppAbility>;

    const abilityBuilder = new AbilityBuilder(AppAbility);

    await this.buildAbilityFor(user, abilityBuilder);

    return abilityBuilder.build({
      // Read https://casl.js.org/v5/en/guide/subject-type-detection#use-classes-as-subject-types for details
      detectSubjectType: (item) =>
        item.constructor as unknown as ExtractSubjectType<
          Subjects<PureAppSubject>
        >,
    });
  }

  private async getRoleFor(user: User): Promise<Role> {
    return await this.prismaService.role.findUnique({
      where: {
        id: user.roleId,
      },
    });
  }

  private async buildAbilityFor(
    user: User,
    abilityBuilder: AbilityBuilder<AppAbility>,
  ) {
    const role = await this.getRoleFor(user);

    switch (role.namaRole) {
      case RoleEnum.Admin:
        this.buildAbilityForAdmin(abilityBuilder);
        break;
      case RoleEnum.Dokter:
        this.buildAbilityForDokter(user, abilityBuilder);
        break;
      case RoleEnum.Pasien:
        this.buildAbilityForPasien(user, abilityBuilder);
        break;
      case RoleEnum.PasienAnak:
        this.buildAbilityForPasienAnak(user, abilityBuilder);
        break;
      default:
        throw new ForbiddenException();
    }
  }

  private buildAbilityForAdmin({ can }: AbilityBuilder<AppAbility>) {
    can(Action.Manage, 'Role');
    can(Action.Manage, 'User');
    can(Action.Manage, 'Spesialis');
    can(Action.Manage, 'Poliklinik');
    can(Action.Manage, 'Dokter');
    can(Action.Manage, 'JadwalPraktek');
    can(Action.Manage, 'KapasitasAntrian');
    can(Action.Manage, 'Distrik');
    can(Action.Manage, 'Alamat');
    can(Action.Manage, 'Pasien');
    can(Action.Manage, 'PasienAnak');
    can(Action.Manage, 'PasienAntrian');
    can(Action.Manage, 'AccessToken');
    can(Action.Manage, 'RefreshToken');
  }

  private buildAbilityForDokter(
    user: User,
    { can }: AbilityBuilder<AppAbility>,
  ) {
    can(Action.Read, 'User', {
      id: user.id,
    });
    can(Action.Update, 'User', {
      id: user.id,
    });
    can(Action.Read, 'Spesialis');
    can(Action.Read, 'Poliklinik');
    can(Action.Read, 'Dokter', {
      user: {
        id: user.id,
      },
    });
    can(Action.Update, 'Dokter', {
      user: {
        id: user.id,
      },
    });
    can(Action.Read, 'JadwalPraktek');
    can(Action.Read, 'KapasitasAntrian');
    can(Action.Read, 'Pasien', {
      pasienAntrians: {
        every: {
          jadwalPraktek: {
            dokter: {
              user: {
                id: user.id,
              },
            },
          },
        },
      },
    });
    can(Action.Read, 'PasienAnak', {
      pasienAntrians: {
        every: {
          jadwalPraktek: {
            dokter: {
              user: {
                id: user.id,
              },
            },
          },
        },
      },
    });
    can(Action.Read, 'PasienAntrian', {
      jadwalPraktek: {
        dokter: {
          user: {
            id: user.id,
          },
        },
      },
    });
    can(Action.Manage, 'ResepObat', {
      hasilPeriksa: {
        pasienAntrian: {
          jadwalPraktek: {
            dokter: {
              user: {
                id: user.id,
              },
            },
          },
        },
      },
    });
    can(Action.Manage, 'Diagnosa', {
      hasilPeriksa: {
        pasienAntrian: {
          jadwalPraktek: {
            dokter: {
              user: {
                id: user.id,
              },
            },
          },
        },
      },
    });
    can(Action.Manage, 'HasilPeriksa', {
      pasienAntrian: {
        jadwalPraktek: {
          dokter: {
            user: {
              id: user.id,
            },
          },
        },
      },
    });
  }

  private buildAbilityForPasien(
    user: User,
    { can }: AbilityBuilder<AppAbility>,
  ) {
    can(Action.Read, 'User', {
      id: user.id,
    });
    can(Action.Update, 'User', {
      id: user.id,
    });
    can(Action.Read, 'Spesialis');
    can(Action.Read, 'Poliklinik');
    can(Action.Read, 'Dokter');
    can(Action.Read, 'JadwalPraktek');
    can(Action.Read, 'KapasitasAntrian');
    can(Action.Read, 'Distrik');
    can(Action.Read, 'Kampung');
    can(Action.Manage, 'Alamat', {
      pasien: {
        user: {
          id: user.id,
        },
      },
    });
    can(Action.Read, 'Pasien', {
      user: {
        id: user.id,
      },
    });
    can(Action.Update, 'Pasien', {
      user: {
        id: user.id,
      },
    });
    can(Action.Create, 'PasienAntrian');
    can(Action.Read, 'PasienAntrian');
    can(Action.Update, 'PasienAntrian', {
      pasien: {
        user: {
          id: user.id,
        },
      },
    });
    can(Action.Delete, 'PasienAntrian', {
      pasien: {
        user: {
          id: user.id,
        },
      },
    });
    can(Action.Read, 'ResepObat');
    can(Action.Read, 'Diagnosa');
    can(Action.Read, 'HasilPeriksa');
  }

  private buildAbilityForPasienAnak(
    user: User,
    abilityBuilder: AbilityBuilder<AppAbility>,
  ) {
    const { can } = abilityBuilder;

    can(Action.Read, 'User', {
      id: user.id,
    });
    can(Action.Update, 'User', {
      id: user.id,
    });
    can(Action.Read, 'Spesialis');
    can(Action.Read, 'Poliklinik');
    can(Action.Read, 'Dokter');
    can(Action.Read, 'JadwalPraktek');
    can(Action.Read, 'KapasitasAntrian');
    can(Action.Read, 'Distrik');
    can(Action.Read, 'Kampung');
    can(Action.Manage, 'Alamat', {
      pasienAnak: {
        user: {
          id: user.id,
        },
      },
    });
    can(Action.Read, 'PasienAnak', {
      user: {
        id: user.id,
      },
    });
    can(Action.Update, 'PasienAnak', {
      user: {
        id: user.id,
      },
    });
    can(Action.Create, 'PasienAntrian');
    can(Action.Read, 'PasienAntrian');
    can(Action.Update, 'PasienAntrian', {
      pasienAnak: {
        user: {
          id: user.id,
        },
      },
    });
    can(Action.Delete, 'PasienAntrian', {
      pasienAnak: {
        user: {
          id: user.id,
        },
      },
    });
    can(Action.Read, 'ResepObat');
    can(Action.Read, 'Diagnosa');
    can(Action.Read, 'HasilPeriksa');
  }
}
