import { supabase } from './supabase';

export async function testConnection() {
  try {
    const { data, error } = await supabase.from('_test_connection').select('*').limit(1);
    
    if (error && error.code !== 'PGRST116' && error.code !== '42P01') {
      console.error('Supabase connection error:', error);
      return { success: false, message: error.message };
    }
    
    console.log('Supabase connection successful (or table does not exist but connected)');
    return { success: true, message: 'Connected to Supabase' };
  } catch (err) {
    console.error('Unexpected error:', err);
    return { success: false, message: 'Unexpected error' };
  }
}
