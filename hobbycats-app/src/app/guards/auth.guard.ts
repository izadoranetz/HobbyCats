import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { StateService } from '../services/state.service';

export const authGuard = () => {
  const state = inject(StateService);
  const router = inject(Router);
  if (state.isLoggedIn()) return true;
  return router.createUrlTree(['/welcome']);
};
