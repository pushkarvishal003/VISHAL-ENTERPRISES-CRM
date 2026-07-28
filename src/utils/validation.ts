export function validateUserId(userId: string): { valid: boolean; message?: string } {
  if (userId.length < 8) {
    return { valid: false, message: "User ID must be at least 8 characters long." };
  }
  if (!/[A-Z]/.test(userId)) {
    return { valid: false, message: "User ID must contain at least one uppercase letter (A-Z)." };
  }
  if (!/[a-z]/.test(userId)) {
    return { valid: false, message: "User ID must contain at least one lowercase letter (a-z)." };
  }
  if (!/[0-9]/.test(userId)) {
    return { valid: false, message: "User ID must contain at least one number (0-9)." };
  }
  return { valid: true };
}

export function validatePassword(password: string): { valid: boolean; message?: string } {
  if (password.length < 8) {
    return { valid: false, message: "Password must be at least 8 characters long." };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: "Password must contain at least one uppercase letter (A-Z)." };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, message: "Password must contain at least one lowercase letter (a-z)." };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, message: "Password must contain at least one number (0-9)." };
  }
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password)) {
    return { valid: false, message: "Password must contain at least one special character (e.g. @, #, $, %, !)." };
  }
  return { valid: true };
}

export function generateEmployeeId(existingEmployees: { id: string }[]): string {
  const count = existingEmployees.length + 101;
  return `EMP${count}`;
}
