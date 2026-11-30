import { describe, expect, it } from 'vitest';
import { isValid, validateCourse, validateLogin, validateRegister } from './validators.js';

describe('validateLogin', () => {
  it('accepts a valid email and password', () => {
    expect(isValid(validateLogin({ email: 'a@b.com', password: 'secret1' }))).toBe(true);
  });

  it('rejects an empty form', () => {
    const errors = validateLogin({ email: '', password: '' });
    expect(errors.email).toBeDefined();
    expect(errors.password).toBeDefined();
  });

  it('rejects a malformed email', () => {
    expect(validateLogin({ email: 'not-an-email', password: 'x' }).email).toMatch(/valid/i);
  });
});

describe('validateRegister', () => {
  const good = { name: 'Asha', email: 'asha@example.com', password: 'secret1', confirmPassword: 'secret1' };

  it('accepts valid details', () => {
    expect(isValid(validateRegister(good))).toBe(true);
  });

  it('requires a password of at least 6 characters', () => {
    const errors = validateRegister({ ...good, password: '123', confirmPassword: '123' });
    expect(errors.password).toBeDefined();
  });

  it('requires matching passwords', () => {
    expect(validateRegister({ ...good, confirmPassword: 'different' }).confirmPassword).toBeDefined();
  });
});

describe('validateCourse', () => {
  const good = { title: 'Java', category: 'Programming', description: '', duration: '6 weeks', trainer: 'Anita', fee: '4999' };

  it('accepts a valid course', () => {
    expect(isValid(validateCourse(good))).toBe(true);
  });

  it('reports every missing required field', () => {
    const errors = validateCourse({ title: '', category: '', duration: '', trainer: '', fee: '' });
    expect(Object.keys(errors).sort()).toEqual(['category', 'duration', 'fee', 'title', 'trainer']);
  });

  it('rejects a negative fee', () => {
    expect(validateCourse({ ...good, fee: '-1' }).fee).toBeDefined();
  });
});
