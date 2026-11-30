// Simple form validators. Each returns an object of { field: message } (empty = valid).

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email?.trim()) errors.email = 'Email is required';
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Enter a valid email address';
  if (!password) errors.password = 'Password is required';
  return errors;
}

export function validateRegister({ name, email, password, confirmPassword }) {
  const errors = validateLogin({ email, password });
  if (!name?.trim()) errors.name = 'Name is required';
  else if (name.trim().length > 100) errors.name = 'Name must be at most 100 characters';
  if (password && (password.length < 6 || password.length > 50)) {
    errors.password = 'Password must be 6-50 characters';
  }
  if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match';
  return errors;
}

export function validateCourse({ title, category, description, duration, trainer, fee }) {
  const errors = {};
  if (!title?.trim()) errors.title = 'Title is required';
  else if (title.trim().length > 150) errors.title = 'Title must be at most 150 characters';
  if (!category?.trim()) errors.category = 'Category is required';
  if (!duration?.trim()) errors.duration = 'Duration is required (e.g. 6 weeks)';
  if (!trainer?.trim()) errors.trainer = 'Trainer is required';
  if (description && description.length > 2000) errors.description = 'Description must be at most 2000 characters';
  if (fee === '' || fee === null || fee === undefined) errors.fee = 'Fee is required';
  else if (Number.isNaN(Number(fee)) || Number(fee) < 0) errors.fee = 'Fee must be a number, 0 or more';
  return errors;
}

export function validateName({ name }) {
  const errors = {};
  if (!name?.trim()) errors.name = 'Name is required';
  else if (name.trim().length > 100) errors.name = 'Name must be at most 100 characters';
  return errors;
}

export function validatePasswordChange({ currentPassword, newPassword, confirmPassword }) {
  const errors = {};
  if (!currentPassword) errors.currentPassword = 'Enter your current password';
  if (!newPassword) errors.newPassword = 'Enter a new password';
  else if (newPassword.length < 6 || newPassword.length > 50) errors.newPassword = 'Password must be 6-50 characters';
  else if (newPassword === currentPassword) errors.newPassword = 'Choose a password different from the current one';
  if (confirmPassword !== newPassword) errors.confirmPassword = 'Passwords do not match';
  return errors;
}

export const isValid = (errors) => Object.keys(errors).length === 0;
