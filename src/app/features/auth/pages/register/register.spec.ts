import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Register } from './register';

describe('Register form validation', () => {
  it('requires a valid email, an 8+ character password and matching confirmation', async () => {
    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    const form = TestBed.createComponent(Register).componentInstance.registerForm;

    form.patchValue({ name: 'Ann', email: 'not-an-email', password: 'short', confirmPassword: 'short' });
    expect(form.controls.email.hasError('email')).toBe(true);
    expect(form.controls.password.hasError('minlength')).toBe(true);

    form.patchValue({ email: 'ann@example.com', password: 'longenough1', confirmPassword: 'different1' });
    expect(form.hasError('mismatch')).toBe(true);

    form.patchValue({ confirmPassword: 'longenough1' });
    expect(form.valid).toBe(true);
  });
});
