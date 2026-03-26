import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormGroup, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-[#f2f4f4] p-4 font-[Inter]">
      <div class="w-full max-w-sm bg-white border border-[#adb3b4]/30 shadow-sm rounded-xl p-8">
        <div class="text-center mb-8">
          <img src="https://isbensolution.com/images/alies/nodo.png" alt="Nodo Logo" class="h-10 mx-auto mb-3 object-contain" />
          <h1 class="text-xl font-bold tracking-tight text-[#2d3435]">Chat Nodo</h1>
          <p class="text-sm text-[#5a6061] mt-1">Inicia sesión para continuar</p>
        </div>
        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-4">
          <div class="space-y-1.5">
            <label class="text-sm font-medium text-[#2d3435]">Usuario</label>
            <input formControlName="username" type="text" placeholder="admin" class="flex h-10 w-full rounded-md border border-[#adb3b4]/60 bg-white px-3 py-2 text-sm text-[#2d3435] placeholder:text-[#757c7d] focus:outline-none focus:ring-2 focus:ring-[#4a4bd7] focus:border-transparent transition"/>
          </div>
          <div class="space-y-1.5">
            <label class="text-sm font-medium text-[#2d3435]">Contraseña</label>
            <input formControlName="password" type="password" placeholder="••••" class="flex h-10 w-full rounded-md border border-[#adb3b4]/60 bg-white px-3 py-2 text-sm text-[#2d3435] placeholder:text-[#757c7d] focus:outline-none focus:ring-2 focus:ring-[#4a4bd7] focus:border-transparent transition"/>
          </div>
          @if (errorMsg()) {
            <p class="text-sm text-red-500 font-medium">{{ errorMsg() }}</p>
          }
          <button type="submit" [disabled]="loginForm.invalid" class="w-full h-10 bg-[#4a4bd7] text-white rounded-md text-sm font-medium transition-colors hover:bg-[#3f40c2] disabled:opacity-50 disabled:cursor-not-allowed mt-2">
            Entrar
          </button>
        </form>
        <p class="text-center text-[11px] text-[#adb3b4] mt-6">
          Usuario de prueba: <strong>admin / 1234</strong>
        </p>
      </div>
    </div>
  `
})
export class LoginComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly errorMsg = signal('');

  readonly loginForm = new FormGroup({
    username: new FormControl('admin', { nonNullable: true, validators: [Validators.required] }),
    password: new FormControl('1234', { nonNullable: true, validators: [Validators.required] })
  });

  onSubmit(): void {
    if (this.loginForm.invalid) return;
    const { username, password } = this.loginForm.getRawValue();
    const exitoso = this.authService.login(username, password);

    if (exitoso) {
      this.router.navigate(['/chat']);
    } else {
      this.errorMsg.set('Credenciales incorrectas. Usa admin / 1234');
    }
  }
}
