import bcrypt from 'bcrypt';

const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
};

const comparePassword = async (password: string, hashedPassword: string): Promise<boolean> => {
  return await bcrypt.compare(password, hashedPassword);
};

const validatePasswordStrength = (password: string): { valid: boolean; message: string } => {
  if (password.length < 6) {
    return { valid: false, message: 'Password harus minimal 6 karakter' };
  }
  return { valid: true, message: 'Password valid' };
};

// Export functions
export {
  hashPassword,
  comparePassword,
  validatePasswordStrength
};