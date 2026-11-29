const { execSync } = require('child_process');
const fs = require('fs');

fs.writeFileSync('temp_test.c', '#include <stdio.h>\nint main() { printf("GCC_WORKS_SUCCESSFULLY\\n"); return 0; }\n');
try {
  execSync('gcc temp_test.c -o temp_test.exe');
  const result = execSync('.\\temp_test.exe').toString();
  console.log('Result:', result.trim());
} finally {
  if (fs.existsSync('temp_test.c')) fs.unlinkSync('temp_test.c');
  if (fs.existsSync('temp_test.exe')) fs.unlinkSync('temp_test.exe');
}
