import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { StateService } from '../../services/state.service';

@Component({
  selector: 'app-welcome',
  standalone: true,
  templateUrl: './welcome.html',
})
export class WelcomeComponent implements OnInit {
  private router = inject(Router);
  private state = inject(StateService);

  ngOnInit() {
    if (this.state.isLoggedIn()) {
      this.router.navigate(['/home']);
    }
  }

  createAccount() {
    this.router.navigate(['/onboarding']);
  }

  login() {
    this.router.navigate(['/login']);
  }
}
