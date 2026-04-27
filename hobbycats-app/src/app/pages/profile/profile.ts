import { Component, inject, computed } from '@angular/core';
import { Router } from '@angular/router';
import { StateService } from '../../services/state.service';
import { NavbarComponent } from '../../components/navbar/navbar';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [NavbarComponent],
  templateUrl: './profile.html',
})
export class ProfileComponent {
  private state = inject(StateService);
  private router = inject(Router);

  user = this.state.user;
  hobbies = this.state.hobbies;
  totalCheckins = computed(() => this.state.hobbies().reduce((s, h) => s + h.totalCheckins, 0));

  initials = computed(() => {
    const name = this.state.user()?.name ?? '';
    return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?';
  });

  logout() {
    this.state.clearState();
    this.router.navigate(['/welcome']);
  }
}
