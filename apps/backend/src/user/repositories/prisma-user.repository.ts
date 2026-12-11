import {
  type User,
  type UserId,
  type Username,
  UsernameSchema,
} from '@cityborn/api';
import { Inject, Injectable } from '@nestjs/common';
import { TransactionHost } from '@nestjs-cls/transactional';
import type { Prisma, User as PrismaUser } from '@prisma/client';
import type { AuthSession, AuthVersion } from '../../common/types/auth-session';
import type { PrismaTransactionHost } from '../../prisma/prisma-cls.module';
import { UserMapper } from '../user.mapper';
import type {
  CreateUserData,
  IdentityProvider,
  IdentityProviderAccount,
  IdentityProviderLink,
  UnverifiedAccountReclaim,
  UserCredentials,
  UserRepository,
} from './user.repository';

function sameEmailAs(email: string): Prisma.StringFilter<'User'> {
  return { in: [email], mode: 'insensitive' };
}

function identityProviderIdField({
  provider,
  providerUserId,
}: {
  provider: IdentityProvider;
  providerUserId: string | null;
}): { googleId: string | null } | { appleId: string | null } {
  return provider === 'google'
    ? { googleId: providerUserId }
    : { appleId: providerUserId };
}

@Injectable()
export class PrismaUserRepository implements UserRepository {
  constructor(
    @Inject(TransactionHost) private readonly txHost: PrismaTransactionHost,
  ) {}

  async create({
    identityProviderAccount,
    ...data
  }: CreateUserData): Promise<User> {
    const user: PrismaUser = await this.txHost.tx.user.create({
      data: {
        ...data,
        ...(identityProviderAccount &&
          identityProviderIdField(identityProviderAccount)),
      },
    });
    return UserMapper.toUser(user);
  }

  async delete(user_id: UserId): Promise<void> {
    await this.txHost.tx.user.delete({ where: { id: user_id } });
  }

  async findAuthSessionById(id: UserId): Promise<AuthSession | null> {
    const user: PrismaUser | null = await this.txHost.tx.user.findUnique({
      where: { id },
    });
    return user ? UserMapper.toAuthSession(user) : null;
  }

  async findById(id: UserId): Promise<User | null> {
    const user: PrismaUser | null = await this.txHost.tx.user.findUnique({
      where: { id },
    });
    return user ? UserMapper.toUser(user) : null;
  }

  async findCredentialsById(id: UserId): Promise<UserCredentials | null> {
    const user: PrismaUser | null = await this.txHost.tx.user.findUnique({
      where: { id },
    });
    return user ? UserMapper.toUserCredentials(user) : null;
  }

  async findCredentialsByEmail(email: string): Promise<UserCredentials | null> {
    const user: PrismaUser | null = await this.txHost.tx.user.findFirst({
      where: { email: sameEmailAs(email) },
    });
    return user ? UserMapper.toUserCredentials(user) : null;
  }

  async findByIdentifier(identifier: string): Promise<User | null> {
    const user: PrismaUser | null = await this.txHost.tx.user.findFirst({
      where: {
        OR: [{ email: sameEmailAs(identifier) }, { username: identifier }],
      },
    });
    return user ? UserMapper.toUser(user) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const user: PrismaUser | null = await this.txHost.tx.user.findFirst({
      where: { email: sameEmailAs(email) },
    });
    return user ? UserMapper.toUser(user) : null;
  }

  async findCredentialsByIdentifier(
    identifier: string,
  ): Promise<UserCredentials | null> {
    const user: PrismaUser | null =
      (await this.txHost.tx.user.findFirst({
        where: { email: sameEmailAs(identifier) },
      })) ??
      (await this.txHost.tx.user.findUnique({
        where: { username: identifier },
      }));
    return user ? UserMapper.toUserCredentials(user) : null;
  }

  async existsByUsername(username: string): Promise<boolean> {
    const user: Pick<PrismaUser, 'id'> | null =
      await this.txHost.tx.user.findUnique({
        where: { username },
        select: { id: true },
      });
    return user !== null;
  }

  async findByIdentityProviderAccount(
    account: IdentityProviderAccount,
  ): Promise<User | null> {
    const user: PrismaUser | null = await this.txHost.tx.user.findFirst({
      where: identityProviderIdField(account),
    });
    return user ? UserMapper.toUser(user) : null;
  }

  async linkIdentityProviderAccount({
    userId,
    provider,
    providerUserId,
  }: IdentityProviderLink): Promise<User | null> {
    const updated: { count: number } = await this.txHost.tx.user.updateMany({
      where: {
        id: userId,
        ...identityProviderIdField({ provider, providerUserId: null }),
      },
      data: identityProviderIdField({ provider, providerUserId }),
    });
    if (updated.count === 0) return null;
    return this.findById(userId);
  }

  async findByIdentifiers(
    username: Username,
    email: string,
  ): Promise<Pick<User, 'username' | 'email'> | null> {
    const existingUser: PrismaUser | null = await this.txHost.tx.user.findFirst(
      {
        where: { OR: [{ username }, { email: sameEmailAs(email) }] },
      },
    );
    return existingUser
      ? {
          username: UsernameSchema.parse(existingUser.username),
          email: existingUser.email,
        }
      : null;
  }

  async markEmailVerified({
    userId,
    email,
  }: {
    userId: UserId;
    email: string;
  }): Promise<User | null> {
    const updated: { count: number } = await this.txHost.tx.user.updateMany({
      where: { id: userId, email },
      data: { isVerified: true },
    });
    if (updated.count === 0) return null;
    return this.findById(userId);
  }

  async updateUsername(userId: UserId, username: Username): Promise<User> {
    const user: PrismaUser = await this.txHost.tx.user.update({
      where: { id: userId },
      data: { username },
    });
    return UserMapper.toUser(user);
  }

  async updateEmail({
    userId,
    email,
  }: {
    userId: UserId;
    email: string;
  }): Promise<User | null> {
    const updated: { count: number } = await this.txHost.tx.user.updateMany({
      where: { id: userId, isVerified: false },
      data: { email },
    });
    if (updated.count === 0) return null;
    return this.findById(userId);
  }

  async deletePasswordResetTokensByUserId(userId: UserId): Promise<void> {
    await this.txHost.tx.passwordResetToken.deleteMany({ where: { userId } });
  }

  async updatePassword(userId: UserId, passwordHash: string): Promise<void> {
    await this.txHost.tx.user.update({
      where: { id: userId },
      data: { password: passwordHash },
    });
    await this.txHost.tx.passwordResetToken.deleteMany({ where: { userId } });
  }

  async incrementAuthVersion(userId: UserId): Promise<AuthVersion> {
    const user: { authVersion: number } = await this.txHost.tx.user.update({
      where: { id: userId },
      data: { authVersion: { increment: 1 } },
      select: { authVersion: true },
    });
    return user.authVersion;
  }

  async reclaimUnverifiedAccount({
    userId,
    type,
  }: UnverifiedAccountReclaim): Promise<AuthSession> {
    const user: PrismaUser = await this.txHost.tx.user.update({
      where: { id: userId },
      data: {
        password: null,
        isVerified: true,
        type,
        authVersion: { increment: 1 },
      },
    });
    return UserMapper.toAuthSession(user);
  }
}
