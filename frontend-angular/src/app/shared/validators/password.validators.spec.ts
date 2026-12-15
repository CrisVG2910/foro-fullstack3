
import { FormControl, FormGroup } from '@angular/forms';

import {
  contieneMayuscula,
  contieneMinuscula,
  contieneNumero,
  contieneEspecial,
  coincidenPasswords
} from './password.validators';

describe('Validaciones de contraseña', () => {

  it('debe exigir una letra mayúscula', () => {
    expect(contieneMayuscula(new FormControl('abc123!')))
      .toEqual({ mayuscula: true });

    expect(contieneMayuscula(new FormControl('Abc123!')))
      .toBeNull();
  });

  it('debe exigir una letra minúscula', () => {
    expect(contieneMinuscula(new FormControl('ABC123!')))
      .toEqual({ minuscula: true });

    expect(contieneMinuscula(new FormControl('Abc123!')))
      .toBeNull();
  });

  it('debe exigir un número', () => {
    expect(contieneNumero(new FormControl('Abcdef!')))
      .toEqual({ numero: true });

    expect(contieneNumero(new FormControl('Abc123!')))
      .toBeNull();
  });

  it('debe exigir un carácter especial', () => {
    expect(contieneEspecial(new FormControl('Abc123')))
      .toEqual({ especial: true });

    expect(contieneEspecial(new FormControl('Abc123!')))
      .toBeNull();
  });

  it('debe rechazar contraseñas que no coinciden', () => {
    const formulario = new FormGroup({
      password: new FormControl('Abc123!'),
      confirmarPassword: new FormControl('Otra123!')
    });

    expect(coincidenPasswords(formulario))
      .toEqual({ passwordsDistintas: true });
  });

  it('debe aceptar contraseñas coincidentes', () => {
    const formulario = new FormGroup({
      password: new FormControl('Abc123!'),
      confirmarPassword: new FormControl('Abc123!')
    });

    expect(coincidenPasswords(formulario)).toBeNull();
  });

});
