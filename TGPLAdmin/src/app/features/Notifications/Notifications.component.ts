import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { NotificationServices } from './notification.service';
import { GenericFormComponent } from '../../core/shared/generic-form/generic-form.component';
import { GenericFormConfig } from '../../core/shared/generic-form-config';
import { FormField } from '../../core/shared/form-field.model';
import { ApiResponse } from '../../core/models/ApiResponse';
import { HttpErrorResponse } from '@angular/common/http';
import { UserNotification } from './notification.model';
declare var $: any;
@Component({
  selector: 'app-Notifications-form',
  imports: [GenericFormComponent],
  templateUrl: './Notifications.component.html',
  styleUrl: './Notifications.component.css',
})
export class NotoficationsFormComponent
  implements GenericFormConfig<UserNotification>, OnChanges
{
  constructor(
    private apiService: NotificationServices,
    private toastr: ToastrService
  ) {}
  handleCancel() {
    this.onCancel.emit();
  }
  ngOnChanges(changes: SimpleChanges): void {}

  @Output() onSave = new EventEmitter<UserNotification>();
  @Output() onCancel = new EventEmitter();

  title: string = 'Send Notification';

  fields: FormField<UserNotification>[] = [
    {
      key: 'title',
      label: 'Title',
      type: 'text',
      required: true,
    },
    {
      key: 'body',
      label: 'Body',
      type: 'longtext',
      required: true,
    },
  ];
  handleSave(model: UserNotification) {
    if (model.title == '' || model.body == '') {
      this.toastr.error('Title and Body required.');
    } else {
      var query = `title=${model.title}&body=${model.body}`;
      this.apiService.send<ApiResponse<any>>(query).subscribe({
        next: (res) => {
          if (res.responseStatus == 0) {
            this.toastr.error(res.message);
          } else {
            this.toastr.success('Notification Send Successfully.');
          }
        },
        error: (err: HttpErrorResponse) => {
          this.toastr.error(JSON.stringify(err));
          console.error('HTTP Status:', err.status);
          console.error('Status Text:', err.statusText);
          console.error('URL:', err.url);
          console.error('Error Body:', err.error); // often your API’s JSON
          console.error('Complete Error:', err); //
        },
      });
    }
  }
}
