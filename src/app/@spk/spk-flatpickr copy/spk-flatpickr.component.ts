import { CommonModule } from '@angular/common';
import { Component, Input, ViewChild, OnInit, OnChanges } from '@angular/core';
import {
  FormsModule,
  ReactiveFormsModule,
  NG_VALUE_ACCESSOR,
  ControlValueAccessor,
  FormControl,
} from '@angular/forms';
import { Plugin } from 'flatpickr/dist/types/options';
import { FlatpickrDefaults, FlatpickrModule } from 'angularx-flatpickr';

// Import the monthSelectPlugin
import monthSelectPlugin from 'flatpickr/dist/plugins/monthSelect';

interface MonthSelectConfig {
  shorthand?: boolean;
  dateFormat?: string;
  altFormat?: string;
  theme?: string;
}

@Component({
  selector: 'spk-flatpickr',
  standalone: true,
  imports: [FlatpickrModule, CommonModule, FormsModule, ReactiveFormsModule],
  providers: [
    FlatpickrDefaults,
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: SpkFlatpickrComponent,
      multi: true,
    },
  ],
  templateUrl: './spk-flatpickr.component.html',
  styleUrl: './spk-flatpickr.component.scss',
})
export class SpkFlatpickrComponent
  implements OnInit, OnChanges, ControlValueAccessor
{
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
  @Input() mode: 'single' | 'range' | 'multiple' = 'range';
  @Input() type: 'date' | 'month' | 'year' = 'date';
  @Input() formControl!: FormControl;
  rangeValue: any = null;
  @ViewChild('flatpickrElement') flatpickrElement: any;
  @Input() options: any = {};
  public flatpickrOptions: any = {};

  constructor() {}

  ngOnInit() {
    this.setFlatpickrOptions();
  }

  ngOnChanges() {
    this.setFlatpickrOptions();
  }

  private setFlatpickrOptions() {
    // Base options
    this.flatpickrOptions = {
      enableTime: this.enableTime,
      noCalendar: this.noCalendar,
      dateFormat: this.dateFormat,
      placeholder: this.placeholder,
      defaultDate: null,
      allowInput: true,
      convertModelValue: this.convertModelValue,
      minDate: this.minDate,
      maxDate: this.maxDate,
    };

    // Configure based on type
    switch (this.type) {
      case 'month':
        const monthSelectConfig: MonthSelectConfig = {
          shorthand: false, // Set to false to show full month names
          dateFormat: 'F Y', // Format: "February 2025"
          altFormat: 'F Y',
          theme: 'light',
        };

        this.flatpickrOptions = {
          ...this.flatpickrOptions,
          plugins: [monthSelectPlugin(monthSelectConfig) as Plugin],
          dateFormat: 'F Y',
          altFormat: 'F Y',
          allowInput: false, // Prevent manual input
          clickOpens: true,
          // Additional styling options
          onReady: function (selectedDates: any, dateStr: any, instance: any) {
            // Customize the month selector appearance
            const monthSelectContainer =
              instance.calendarContainer.querySelector(
                '.flatpickr-monthSelect-wrap'
              );
            if (monthSelectContainer) {
              monthSelectContainer.style.fontSize = '14px';
              monthSelectContainer.style.fontFamily = 'inherit';
            }
          },
        };
        break;

      case 'year':
        this.flatpickrOptions = {
          ...this.flatpickrOptions,
          mode: 'single',
          dateFormat: 'Y',
          altFormat: 'Y',
          onReady: (selectedDates: any, dateStr: any, instance: any) => {
            // Hide month and day containers
            const calendarContainer = instance.calendarContainer;
            const monthContainer =
              calendarContainer.querySelector('.flatpickr-month');
            const dayContainer =
              calendarContainer.querySelector('.dayContainer');
            const weekdaysContainer = calendarContainer.querySelector(
              '.flatpickr-weekdays'
            );

            if (monthContainer) monthContainer.style.display = 'none';
            if (dayContainer) dayContainer.style.display = 'none';
            if (weekdaysContainer) weekdaysContainer.style.display = 'none';

            // Create year selector dropdown
            const yearSelectorContainer = document.createElement('div');
            yearSelectorContainer.className = 'flatpickr-year-container';
            yearSelectorContainer.style.cssText =
              'padding: 20px; text-align: center;';

            const yearSelector = document.createElement('select');
            yearSelector.className = 'flatpickr-year-select';
            yearSelector.style.cssText = `
              width: 100%; 
              padding: 10px; 
              font-size: 16px; 
              text-align: center; 
              border: 1px solid #ddd; 
              border-radius: 4px;
              background: white;
            `;

            // Generate year options
            const currentYear = new Date().getFullYear();
            for (
              let year = currentYear - 50;
              year <= currentYear + 10;
              year++
            ) {
              const option = document.createElement('option');
              option.value = year.toString();
              option.textContent = year.toString();
              yearSelector.appendChild(option);
            }

            yearSelector.addEventListener('change', (event) => {
              const target = event.target as HTMLSelectElement;
              if (target.value) {
                const selectedYear = parseInt(target.value);
                const date = new Date(selectedYear, 0, 1);
                instance.setDate(date);
                instance.close();
              }
            });

            yearSelectorContainer.appendChild(yearSelector);
            calendarContainer.appendChild(yearSelectorContainer);
          },
        };
        break;

      default: // 'date'
        // Keep default date picker options
        break;
    }
  }

  toggle() {
    if (this.flatpickrElement?.nativeElement?._flatpickr) {
      this.flatpickrElement.nativeElement._flatpickr.toggle();
    }
  }

  value: any = '';
  onChange = (_: any) => {};
  onTouched = () => {};

  writeValue(value: any): void {
    if (this.convertModelValue && value instanceof Date) {
      this.value = value;
    } else if (value instanceof Date) {
      let formattedValue: string;

      switch (this.type) {
        case 'month':
          const monthNames = [
            'January',
            'February',
            'March',
            'April',
            'May',
            'June',
            'July',
            'August',
            'September',
            'October',
            'November',
            'December',
          ];
          formattedValue = `${
            monthNames[value.getMonth()]
          } ${value.getFullYear()}`;
          break;
        case 'year':
          formattedValue = value.getFullYear().toString();
          break;
        default:
          const year = value.getFullYear();
          const month = ('0' + (value.getMonth() + 1)).slice(-2);
          const day = ('0' + value.getDate()).slice(-2);
          formattedValue = `${year}-${month}-${day}`;
      }

      this.value = formattedValue;
    } else {
      this.value = value;
    }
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
