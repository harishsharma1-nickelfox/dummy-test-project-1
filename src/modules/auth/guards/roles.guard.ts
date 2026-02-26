import { Injectable, CanActivate, ExecutionContext, Logger } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '@common/decorators/roles.decorator';
import { RoleEnum } from '@common/enums/role.enum';
import { User } from '@modules/users/entities/user.entity';
import { Role } from '@modules/users/entities/role.entity'; // Rule 45: Import Role entity

@Injectable()
export class RolesGuard implements CanActivate {
  private readonly logger = new Logger(RolesGuard.name);

  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<RoleEnum[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true; // No roles specified, access granted
    }

    const { user } = context.switchToHttp().getRequest();

    if (!user || !user.roles) {
      this.logger.warn('User or user roles not found in request for role-based access check.');
      return false;
    }

    const userRoles = user.roles.map((role: Role) => role.name); // Rule 24: Typed lambda param

    const hasRequiredRole = requiredRoles.some((role: RoleEnum) => userRoles.includes(role)); // Rule 24: Typed lambda param

    if (!hasRequiredRole) {
      this.logger.warn(`User ${user.email} (ID: ${user.id}) does not have required roles: ${requiredRoles.join(', ')}. User roles: ${userRoles.join(', ')}`);
    }

    return hasRequiredRole;
  }
}
