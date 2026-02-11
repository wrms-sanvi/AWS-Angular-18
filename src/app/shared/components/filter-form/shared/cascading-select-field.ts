// import {
//   Component,
//   EventEmitter,
//   effect,
//   ChangeDetectionStrategy,
//   input,
//   output,
// } from '@angular/core';
// import { FormControl, ReactiveFormsModule } from '@angular/forms';
// import { CommonModule } from '@angular/common';
// import { NgSelectModule } from '@ng-select/ng-select';
// import { Option } from './types';

// @Component({
//   selector: 'app-cascading-select-field',
//   standalone: true,
//   imports: [CommonModule, ReactiveFormsModule, NgSelectModule],
//   template: `
//     <ng-select
//       class="ng-select custom-placeholder-style"
//       [formControl]="control()"
//       [id]="fieldName()"
//       [items]="options()"
//       [bindLabel]="bindLabel()"
//       [clearable]="true"
//       [multiple]="multiple()"
//       [placeholder]="placeholder()"
//       [required]="required()"
//       virtualScroll="true"
//       [isOpen]="isOpen()"
//     >
//     </ng-select>
//   `,
//   changeDetection: ChangeDetectionStrategy.OnPush,
// })
// export class CascadingSelectFieldComponent {
//   control = input.required<FormControl>();
//   fieldName = input.required<string>();
//   placeholder = input<string>('Select...');
//   multiple = input<boolean>(false);
//   bindLabel = input<string>('name');
//   required = input<boolean>(false);
//   isOpen = input<boolean | undefined>(false);
//   options = input<Option[]>([]);
//   // @Output() selectionChange = new EventEmitter<any>();
//   selectionChange = output<EventEmitter<any>>();
//   constructor() {
//     // ✅ Control value change hone pe emit karo
//     effect(() => {
//       // ✅ FIX: Options ki value ko constructor ki jagah effect mein check karo
//       const optionsArray = this.options();

//       // Agar aapko options array ki length 0 se zyada dikh rahi hai (e.g., 43 items)
//       // Toh data sahi hai!
//     });
//     effect(() => {
//       const value = this.control().value;
//       // console.log(value,"hii");
//       if (value !== null && value !== undefined) {
//         this.selectionChange.emit(value);
//       }
//     });
//   }
// }

import {
  Component,
  EventEmitter,
  effect,
  ChangeDetectionStrategy,
  input,
  output,
  computed,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NgSelectModule } from '@ng-select/ng-select';
import { Option } from './types';

@Component({
  selector: 'app-cascading-select-field',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgSelectModule],
  template: `
    <ng-select
      class="ng-select custom-placeholder-style"
      [formControl]="control()"
      [id]="fieldName()"
      [items]="enhancedOptions()"
      [bindLabel]="bindLabel()"
      [clearable]="true"
      [multiple]="multiple()"
      [placeholder]="placeholder()"
      [required]="required()"
      virtualScroll="true"
      [isOpen]="isOpen()"
      (change)="onSelectionChange($event)"
    >
      <ng-template ng-option-tmp let-item="item" let-index="index">
        <span [class.fw-bold]="item.isAction">
          {{ item[bindLabel()] }}
        </span>
      </ng-template>
    </ng-select>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CascadingSelectFieldComponent {
  control = input.required<FormControl>();
  fieldName = input.required<string>();
  placeholder = input<string>('Select...');
  multiple = input<boolean>(false);
  bindLabel = input<string>('name');
  required = input<boolean>(false);
  isOpen = input<boolean | undefined>(false);
  options = input<Option[]>([]);
  showSelectAll = input<boolean>(true);

  selectionChange = output<EventEmitter<any>>();

  // Add Select All / Clear All options at the top
  enhancedOptions = computed(() => {
    const opts = this.options();

    if (!this.multiple() || !this.showSelectAll() || opts.length === 0) {
      return opts;
    }

    const actionOptions: Option[] = [
      {
        id: 'SELECT_ALL',
        name: ' Select All',
        isAction: true,
      } as any,
      {
        id: 'CLEAR_ALL',
        name: 'Clear All',
        isAction: true,
      } as any,
    ];

    return [...actionOptions, ...opts];
  });

  constructor() {
    effect(() => {
      const optionsArray = this.options();
      // Options are reactive and will update when changed
    });

    effect(() => {
      const value = this.control().value;
      if (value !== null && value !== undefined) {
        // Filter out action items before emitting
        const filteredValue = Array.isArray(value)
          ? value.filter(
              (item: any) => item.id !== 'SELECT_ALL' && item.id !== 'CLEAR_ALL'
            )
          : value;

        if (filteredValue !== value || !Array.isArray(value)) {
          this.selectionChange.emit(filteredValue);
        }
      }
    });
  }

  onSelectionChange(selectedValues: any): void {
    if (!this.multiple() || !Array.isArray(selectedValues)) {
      return;
    }

    const hasSelectAll = selectedValues.some(
      (item: any) => item.id === 'SELECT_ALL'
    );

    const hasClearAll = selectedValues.some(
      (item: any) => item.id === 'CLEAR_ALL'
    );

    if (hasSelectAll) {
      // Select all real options (exclude action items)
      const allRealOptions = this.options();
      this.control().setValue(allRealOptions, { emitEvent: false });
    } else if (hasClearAll) {
      // Clear all selections

      this.control().setValue([], { emitEvent: true });
    } else {
      // Remove action items from selection if somehow still present
      const filteredValues = selectedValues.filter(
        (item: any) => item.id !== 'SELECT_ALL' && item.id !== 'CLEAR_ALL'
      );

      if (filteredValues.length !== selectedValues.length) {
        this.control().setValue(filteredValues, { emitEvent: false });
      }
    }
  }
}
