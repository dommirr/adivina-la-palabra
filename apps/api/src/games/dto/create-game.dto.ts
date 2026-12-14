import { IsString, Validate, ValidatorConstraint } from 'class-validator';
import type { ValidatorConstraintInterface } from 'class-validator';
import type { CreateGameRequest } from '@adivina/shared';
import { validateNickname } from '@adivina/shared';

@ValidatorConstraint({ name: 'isNickname', async: false })
export class IsNicknameConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return typeof value === 'string' && validateNickname(value).ok;
  }

  defaultMessage(): string {
    return 'El apodo debe tener entre 2 y 20 caracteres.';
  }
}

export class CreateGameDto implements CreateGameRequest {
  @IsString()
  @Validate(IsNicknameConstraint)
  nickname!: string;
}
