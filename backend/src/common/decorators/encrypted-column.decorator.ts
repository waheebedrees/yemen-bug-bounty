import { Column, ColumnOptions } from 'typeorm';
export function EncryptionColumn(options?: ColumnOptions): PropertyDecorator {
  return function (target: Object, propertyKey: string | symbol) {
    Column({
      type: 'bytea',
      nullable: true,
      ...options,
    })(target, propertyKey);
  };
}
