import { CommonModule, NgComponentOutlet } from '@angular/common';
import { Component, input, signal } from '@angular/core';
import { NgbModule, NgbNavModule } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-nav-tab',
  standalone: true,
  imports: [NgbNavModule, NgComponentOutlet, NgbModule, CommonModule],
  templateUrl: './nav-tab.component.html',
  styleUrl: './nav-tab.component.scss',
})
export class NavTabComponent {
  tabs =
    input.required<
      Array<{ title: string; content?: string; component?: any }>
    >();
  active = signal<number>(0);
  customClass = input<string>('');
  buttonStyle = input<Record<string, string | number> | null>(null);
  customStyle = input<Record<string, string | number> | null>(null);
  paddingClass = input<string>('');
  sharedData = input<any>(null);
  getComponentInputs(): Record<string, any> {
    const data = this.sharedData();
    if (!data) return {};

    const inputs: Record<string, any> = {};
    Object.keys(data).forEach((key) => {
      inputs[key] = data[key];
    });
    return inputs;
  }
}
