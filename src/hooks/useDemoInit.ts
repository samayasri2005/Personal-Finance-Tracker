import { useEffect } from 'react';

export const useDemoInit = () => {
  useEffect(() => {
    // Demo user will be created when someone first signs up with demo@example.com
    // or data will be seeded when they sign in
    console.log('Demo functionality enabled - demo user will be created on first signup');
  }, []);
};
