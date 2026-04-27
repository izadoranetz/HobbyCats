import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  templateUrl: './navbar.html',
})
export class NavbarComponent {
  router = inject(Router);

  isActive(path: string): boolean {
    return this.router.url === '/' + path;
  }

  go(path: string) {
    this.router.navigate(['/' + path]);
  }
}
