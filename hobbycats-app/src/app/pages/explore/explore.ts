import { Component, inject, signal, computed } from '@angular/core';
import { StateService, MOCK_GROUPS, MockGroup } from '../../services/state.service';
import { NavbarComponent } from '../../components/navbar/navbar';

@Component({
  selector: 'app-explore',
  standalone: true,
  imports: [NavbarComponent],
  templateUrl: './explore.html',
})
export class ExploreComponent {
  private state = inject(StateService);

  activeFilter = signal('All');
  joinedGroups = this.state.joinedGroups;

  readonly categories = ['All', 'Art', 'Music', 'Crochet', 'Meditation', 'Sports'];
  readonly allGroups = MOCK_GROUPS;

  filteredGroups = computed<MockGroup[]>(() => {
    const f = this.activeFilter();
    return f === 'All' ? this.allGroups : this.allGroups.filter(g => g.category === f);
  });

  setFilter(cat: string) {
    this.activeFilter.set(cat);
  }

  isJoined(id: number): boolean {
    return this.joinedGroups().includes(id);
  }

  toggleJoin(id: number, event: Event) {
    event.stopPropagation();
    this.state.toggleJoinGroup(id);
  }
}
