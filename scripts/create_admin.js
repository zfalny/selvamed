import { config } from 'dotenv';
config();

const url = `${process.env.VITE_SUPABASE_URL}/auth/v1/signup`;
const key = process.env.VITE_SUPABASE_ANON_KEY;

async function main() {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'apikey': key,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      email: 'o7IY24@selvamed.com',
      password: 'o6)1N619',
      data: { name: 'Administrador' }
    })
  });
  const data = await res.json();
  console.log('User created:', data);
}

main();
