import { validate } from 'class-validator';
import { ScopeIdValidator } from './scope-id.validator';
import { GLOBAL_SCOPE_SENTINEL } from '../constants';
import { ScopeType } from '../enums';

class TestDto {
  scopeType?: ScopeType;
  scopeId?: string;
}

describe('ScopeIdValidator', () => {
  let validator: ScopeIdValidator;

  beforeEach(() => {
    validator = new ScopeIdValidator();
  });

  it('should pass for global scope with undefined scopeId', () => {
    const dto = new TestDto();
    dto.scopeType = ScopeType.GLOBAL;
    dto.scopeId = undefined;
    expect(validator.validate(dto.scopeId, { object: dto } as any)).toBe(true);
  });

  it('should pass for global scope with sentinel', () => {
    const dto = new TestDto();
    dto.scopeType = ScopeType.GLOBAL;
    dto.scopeId = GLOBAL_SCOPE_SENTINEL;
    expect(validator.validate(dto.scopeId, { object: dto } as any)).toBe(true);
  });

  it('should fail for global scope with non‑sentinel UUID', () => {
    const dto = new TestDto();
    dto.scopeType = ScopeType.GLOBAL;
    dto.scopeId = '123e4567-e89b-12d3-a456-426614174000';
    expect(validator.validate(dto.scopeId, { object: dto } as any)).toBe(false);
  });

  it('should fail for non‑global scope with missing scopeId', () => {
    const dto = new TestDto();
    dto.scopeType = ScopeType.INSTITUTION;
    dto.scopeId = undefined;
    expect(validator.validate(dto.scopeId, { object: dto } as any)).toBe(false);
  });

  it('should pass for non‑global scope with valid UUID', () => {
    const dto = new TestDto();
    dto.scopeType = ScopeType.INSTITUTION;
    dto.scopeId = '123e4567-e89b-12d3-a456-426614174000';
    expect(validator.validate(dto.scopeId, { object: dto } as any)).toBe(true);
  });
});
