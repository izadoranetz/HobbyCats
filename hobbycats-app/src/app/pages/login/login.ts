import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { StateService } from '../../services/state.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
})
export class LoginComponent {
  private router = inject(Router);
  private state = inject(StateService);

  email = '';
  password = '';
  error = signal('');

  login() {
    if (!this.email || !this.password) {
      this.error.set('Please fill in all fields.');
      return;
    }
    // MVP: if user state exists, allow login; otherwise prompt to create account
    if (this.state.isLoggedIn()) {
      this.router.navigate(['/home']);
    } else {
      this.error.set('No account found. Please create one first.');
    }
  }

  goBack() {
    this.router.navigate(['/welcome']);
  }
}
