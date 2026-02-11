//   inlineDatePicker: boolean = false;
//   weekNumbers!: true;
//   // selectedDate: Date | null = null;
//   flatpickrOptions: any = {
//     inline: true,
//   };
//   rangeValue: any = new Date();

//   constructor() {}

//   ngOnInit() {
//     this.flatpickrOptions = {
//       enableTime: true,
//       noCalendar: true,
//       dateFormat: 'H:i',
//       placeholder: this.placeholder || 'Select Date',
//     };

//     flatpickr('#inlinetime', this.flatpickrOptions);

//     this.flatpickrOptions = {
//       enableTime: true,
//       dateFormat: 'Y-m-d H:i', // Specify the format you want
//       defaultDate: '2023-11-07 14:30', // Set the default/preloaded time (adjust this to your desired time)
//     };

//     flatpickr('#pretime', this.flatpickrOptions);
//   }
// }
import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FlatpickrDefaults, FlatpickrModule } from 'angularx-flatpickr';

@Component({
  selector: 'spk-flatpickr',
  standalone: true,
  imports: [FlatpickrModule, CommonModule, FormsModule, ReactiveFormsModule],
  providers: [FlatpickrDefaults],
  templateUrl: './spk-flatpickr.component.html',
  styleUrl: './spk-flatpickr.component.scss',
})
export class SpkFlatpickrComponent {
  @Input() altInput: boolean = false;
  @Input() convertModelValue: boolean = true;
  @Input() enableTime: boolean = false;
  @Input() noCalendar: boolean = false;
  @Input() inline: boolean = false;
  @Input() class: string = '';
  @Input() dateFormat: string = 'Y-m-d';
  @Input() placeholder: any;
  @Input() minDate: any;
  @Input() maxDate: any;
  @Input() mode: any;

  rangeValue: any = null; // Ensure it's empty initially

  flatpickrOptions: any = {};

  constructor() {}

  ngOnInit() {
    this.flatpickrOptions = {
      enableTime: this.enableTime,
      noCalendar: this.noCalendar,
      dateFormat: this.dateFormat,
      placeholder: this.placeholder,
      defaultDate: null, // Ensure no preselected date
      allowInput: true, // Allows placeholder visibility
    };
  }
  value: any = '';
  onChange = (_: any) => {};
  onTouched = () => {};

  writeValue(value: any): void {
    this.value = value;
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }
  onInputChange(event: any) {
    this.value = event.target.value;
    this.onChange(this.value);
    this.onTouched();
  }
}
