import { supabase } from './supabase';

// Simple hash function for password (client-side)
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function initializeDefaultAdmin(): Promise<void> {
  try {
    // Check if admin exists
    const { data: existingAdmin } = await supabase
      .from('admin_users')
      .select('id')
      .eq('username', 'admin')
      .single();

    if (!existingAdmin) {
      // Create default admin
      const defaultHash = await hashPassword('password@123');
      await supabase.from('admin_users').insert({
        username: 'admin',
        password_hash: defaultHash,
        must_change_password: true
      });
    }
  } catch (error) {
    // Admin might already exist or table is empty, that's fine
    console.log('Admin initialization check completed');
  }
}

export async function loginAdmin(username: string, password: string): Promise<{
  success: boolean;
  admin?: { id: string; username: string; must_change_password: boolean };
  error?: string;
}> {
  try {
    // Initialize default admin if needed
    await initializeDefaultAdmin();

    // Hash the password
    const passwordHash = await hashPassword(password);

    // Query for admin
    const { data: admin, error } = await supabase
      .from('admin_users')
      .select('*')
      .eq('username', username)
      .eq('password_hash', passwordHash)
      .single();

    if (error || !admin) {
      return { success: false, error: 'Invalid credentials' };
    }

    return {
      success: true,
      admin: {
        id: admin.id,
        username: admin.username,
        must_change_password: admin.must_change_password
      }
    };
  } catch (error: any) {
    console.error('Login error:', error);
    return { success: false, error: 'Login failed. Please try again.' };
  }
}

export async function changePassword(
  username: string, 
  currentPassword: string, 
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const currentHash = await hashPassword(currentPassword);
    const newHash = await hashPassword(newPassword);

    // Verify current password
    const { data: admin, error: verifyError } = await supabase
      .from('admin_users')
      .select('*')
      .eq('username', username)
      .eq('password_hash', currentHash)
      .single();

    if (verifyError || !admin) {
      return { success: false, error: 'Current password is incorrect' };
    }

    // Update password
    const { error: updateError } = await supabase
      .from('admin_users')
      .update({ password_hash: newHash, must_change_password: false })
      .eq('id', admin.id);

    if (updateError) {
      return { success: false, error: 'Failed to update password' };
    }

    return { success: true };
  } catch (error: any) {
    console.error('Password change error:', error);
    return { success: false, error: 'Failed to change password. Please try again.' };
  }
}
