import { Injectable, CanActivate, ExecutionContext, Logger } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '@common/decorators/roles.decorator';
import { RoleEnum } from '@common/enums/role.enum';
import { IS_PUBLIC_KEY } from '@common/decorators/public.decorator';
import { Role } from '@modules/users/entities/role.entity'; // Rule 45

@Injectable()
export class RolesGuard implements CanActivate {
  private readonly logger = new Logger(RolesGuard.name); // Rule 20, Rule 29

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
    if (!requiredRoles) {
      return true; // No roles specified, allow access
    }

    const { user } = context.switchToHttp().getRequest();
    if (!user || !user.roles) {
      this.logger.warn('User or user roles not found in request for roles guard.');
      return false;
    }

    const hasRole = user.roles.some((role: Role) => requiredRoles.includes(role.name)); // Rule 24, Rule 45
    if (!hasRole) {
      this.logger.warn(`User ${user.email} does not have required roles: ${requiredRoles.join(', ')}`);
    }
    return hasRole;
  }
}
