import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { UsersService } from '../../services/users.service';
import { userSchema } from '@org/shared';

@Component({
  selector: 'app-user-create',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './user-create.component.html',
  styleUrls: ['./user-create.component.scss'],
})
export class UserCreateComponent {
  form: FormGroup;
  loading = false;
  fieldErrors: Record<string, string[]> = {};
  submitted = false;

  constructor(
    private fb: FormBuilder,
    private usersService: UsersService,
    private dialogRef: MatDialogRef<UserCreateComponent>,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {
    this.form = this.fb.group({
      firstName: [''],
      lastName: [''],
      email: [''],
      phoneNumber: [''],
      birthDate: [''],
      role: ['viewer'],
    });

    // Validate on every change but only show errors after first submit
    this.form.valueChanges.subscribe(() => {
      if (this.submitted) {
        this.validateForm();
        this.cdr.detectChanges();
      }
    });

    // Always re-validate on role change even before submit
    this.form.get('role')?.valueChanges.subscribe(() => {
      if (this.submitted) {
        this.validateForm();
        this.cdr.detectChanges();
      }
    });
  }

  get selectedRole(): string {
    return this.form.get('role')?.value || 'viewer';
  }

  validateForm(): boolean {
    const result = userSchema.safeParse(this.form.value);
    if (!result.success) {
      this.fieldErrors = result.error.flatten().fieldErrors as Record<
        string,
        string[]
      >;

      Object.keys(this.fieldErrors).forEach((field) => {
        this.form.get(field)?.setErrors({ zodError: true });
      });

      return false;
    }

    this.fieldErrors = {};
    Object.keys(this.form.controls).forEach((field) => {
      this.form.get(field)?.setErrors(null);
    });

    return true;
  }

  getError(field: string): string | null {
    if (!this.submitted) return null;
    return this.fieldErrors[field]?.[0] || null;
  }

  submit() {
    this.submitted = true;
    if (!this.validateForm()) {
      this.cdr.detectChanges();
      return;
    }

    this.loading = true;
    this.usersService.createUser(this.form.value).subscribe({
      next: () => {
        this.snackBar.open('User created successfully!', 'Close', {
          duration: 3000,
          panelClass: 'snack-success',
        });
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.loading = false;
        const serverErrors = err?.error?.fieldErrors;
        if (serverErrors) {
          this.fieldErrors = serverErrors;
        } else {
          this.snackBar.open('Failed to create user.', 'Close', {
            duration: 3000,
            panelClass: 'snack-error',
          });
        }
        this.cdr.detectChanges();
      },
    });
  }

  close() {
    this.dialogRef.close(false);
  }
}
