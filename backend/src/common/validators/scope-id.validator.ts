import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';
import { GLOBAL_SCOPE_SENTINEL } from '../constants';
import { ScopeType } from '../enums';

@ValidatorConstraint({ name: 'scopeId', async: false })
export class ScopeIdValidator implements ValidatorConstraintInterface {
  validate(scopeId: any, args: ValidationArguments): boolean {
    const obj = args.object as any;
    const scopeType = obj.scopeType ?? ScopeType.GLOBAL;

    if (scopeType === ScopeType.GLOBAL) {
      return (
        scopeId === undefined ||
        scopeId === null ||
        scopeId === GLOBAL_SCOPE_SENTINEL
      );
    }

    // Non‑global scope: scopeId is required and must be a valid UUID
    if (scopeId === undefined || scopeId === null) return false;
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    return uuidRegex.test(scopeId);
  }

  defaultMessage(args: ValidationArguments): string {
    const obj = args.object as any;
    const scopeType = obj.scopeType ?? ScopeType.GLOBAL;
    if (scopeType === ScopeType.GLOBAL) {
      return `scopeId must be either omitted or equal to the global scope sentinel (${GLOBAL_SCOPE_SENTINEL}) when scopeType is GLOBAL`;
    }
    return `scopeId is required and must be a valid UUID when scopeType is ${scopeType}`;
  }
}
