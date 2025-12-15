import bcrypt from 'bcrypt';

const generateCorrectPassword = async (): Promise<void> => {
  const password = 'password123';
  
  console.log('=== GENERATING CORRECT PASSWORD HASH ===');
  console.log('Password:', password);
  
  // Generate hash dengan bcrypt
  const hash = await bcrypt.hash(password, 10);
  console.log('BCrypt Hash:', hash);
  
  // Test the hash
  const isValid = await bcrypt.compare(password, hash);
  console.log('Hash validation test:', isValid);
  
  console.log('=== COPY THIS HASH TO DATABASE ===');
  console.log(hash);
  console.log('==================================');
};

// Jalankan function
generateCorrectPassword().catch(console.error);