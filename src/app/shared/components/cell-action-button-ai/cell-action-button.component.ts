import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-cell-action-button-ai',
  standalone: true,
  template: `
    <span
      class="badge"
      [ngClass]="buttonClass()"
      style="margin-top:5px; padding:6px 10px; display:flex; align-items:center; cursor:pointer;"
      (click)="handleClick()"
    >
      <i [ngClass]="iconClass()" style="margin-right:5px;"></i>
      <span>{{ label() }}</span>
    </span>
  `,
  imports: [CommonModule],
})
export class CellActionButtonAiComponent {
  label = signal('Action');
  iconClass = signal('fe fe-eye');
  buttonClass = signal('bg-primary');
  functionName = signal('');
  params: any;

  agInit(params: any): void {
    this.params = params;
    this.label.set(params?.label || 'Action');
    this.iconClass.set(params?.iconClass || 'fe fe-eye');
    this.buttonClass.set(params?.buttonClass || 'bg-primary');
    this.functionName.set(params?.functionName || '');
  }

  handleClick() {
    const fn = this.functionName();
    if (
      fn &&
      this.params?.context?.componentParent &&
      typeof this.params.context.componentParent[fn] === 'function'
    ) {
      this.params.context.componentParent[fn](this.params);
    }
  }
}
