import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '@common/decorators/roles.decorator';
import { RoleEnum } from '@common/enums/role.enum';
import { IS_PUBLIC_KEY } from '@common/decorators/public.decorator';
import { Role } from '@modules/users/entities/role.entity'; // Rule 45: Import Role entity

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const requiredRoles = this.reflector.getAllAndOverride<RoleEnum[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles) {
      return true; // No roles specified, allow access
    }

    const { user } = context.switchToHttp().getRequest();
    if (!user || !user.roles) {
      return false; // User not authenticated or no roles assigned
    }

    // Rule 24: Typed lambda parameter
    return requiredRoles.some((role: RoleEnum) => user.roles.map((r: Role) => r.name).includes(role));
  }
}
