import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const Scope = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    // Extract scope from request based on your API design
    // Example: institutionId from params, programId from query, etc.
    const institutionId =
      request.params.institutionId || request.query.institutionId;
    if (institutionId) {
      return { type: 'INSTITUTION', id: institutionId };
    }
    const programId = request.params.programId || request.query.programId;
    if (programId) {
      return { type: 'PROGRAM', id: programId };
    }
    return { type: 'GLOBAL' };
  },
);
