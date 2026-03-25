// src/common/mappers/base.mapper.ts
import { ApiResponse } from '../interfaces/responses';

export interface IBaseMapper<TEntity, TDto> {
  toDto(entity: TEntity): Promise<TDto> | TDto;
  toDtoList(entities: TEntity[]): Promise<TDto[]> | TDto[];
  toApiResponse(
    data: TDto | TDto[],
    message?: string,
  ): ApiResponse<TDto | TDto[]>;
}

export abstract class BaseMapper<TEntity, TDto> implements IBaseMapper<
  TEntity,
  TDto
> {
  abstract toDto(entity: TEntity): Promise<TDto> | TDto;

  async toDtoList(entities: TEntity[]): Promise<TDto[]> {
    return Promise.all(entities.map((entity) => this.toDto(entity)));
  }

  toApiResponse(
    data: TDto | TDto[],
    message?: string,
  ): ApiResponse<TDto | TDto[]> {
    return ApiResponse.success(data, message);
  }
}
