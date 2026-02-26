import { Injectable, CanActivate, ExecutionContext, Logger } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '@common/decorators/roles.decorator';
import { RoleEnum } from '@common/enums/role.enum';
import { User } from '@modules/users/entities/user.entity';
import { Role } from '@modules/users/entities/role.entity'; // Rule 37, Rule 45

@Injectable()
export class RolesGuard implements CanActivate {
  private readonly logger = new Logger(RolesGuard.name); // Rule 29

  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<RoleEnum[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest<{ user: User }>();

    if (!user || !user.roles) {
      this.logger.warn(`User or user roles not found for request to ${context.getHandler().name}`);
      return false;
    }

    // Rule 24: Typed lambda parameter
    const userRoles = user.roles.map((role: Role) => role.name);

    const hasRequiredRole = requiredRoles.some((role: RoleEnum) => userRoles.includes(role));

    if (!hasRequiredRole) {
      this.logger.warn(`User ${user.email} does not have required roles: ${requiredRoles.join(', ')}. User roles: ${userRoles.join(', ')}`);
    }

    return hasRequiredRole;
  }
}
