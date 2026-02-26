import { Injectable, CanActivate, ExecutionContext, Logger } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '@common/decorators/roles.decorator';
import { RoleEnum } from '@common/enums/role.enum';
import { IS_PUBLIC_KEY } from '@common/decorators/public.decorator';
import { User } from '@modules/users/entities/user.entity'; // RULE 45
import { Role } from '@modules/users/entities/role.entity'; // RULE 45

@Injectable()
export class RolesGuard implements CanActivate {
  private readonly logger = new Logger(RolesGuard.name);

  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const requiredRoles = this.reflector.getAllAndOverride<RoleEnum[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!requiredRoles) {
      return true; // No roles specified, allow access
    }

    const { user } = context.switchToHttp().getRequest();
    if (!user || !user.roles) {
      this.logger.warn('User or user roles not found in request for roles guard.');
      return false;
    }

    const hasRole = requiredRoles.some((role: RoleEnum) =>
      user.roles.map((userRole: Role) => userRole.name).includes(role), // RULE 24
    );

    if (!hasRole) {
      this.logger.warn(`User ${user.id} does not have required roles: ${requiredRoles.join(', ')}`);
    }

    return hasRole;
  }
}
