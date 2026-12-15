
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SesionService } from '../services/sesion.service';

export const requiereSesion: CanActivateFn = () => {
  const sesion = inject(SesionService);
  const router = inject(Router);

  return sesion.usuarioActual()
    ? true
    : router.createUrlTree(['/login']);
};

export const requiereAdmin: CanActivateFn = () => {
  const sesion = inject(SesionService);
  const router = inject(Router);

  if (!sesion.usuarioActual()) {
    return router.createUrlTree(['/login']);
  }

  return sesion.esAdmin()
    ? true
    : router.createUrlTree(['/']);
};
