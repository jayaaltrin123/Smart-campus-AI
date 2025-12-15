# 🔴 CRITICAL FIX: You Must Logout and Login Again!

## Why 403 Forbidden Errors?

After backend restart, your **JWT token is invalid/expired**. The frontend still has the old token but the backend doesn't recognize it.

## Quick Fix (2 minutes)

### Option 1: Clear Browser Storage (Recommended)
1. Open browser DevTools (F12)
2. Go to **Application** tab (Chrome) or **Storage** tab (Firefox)
3. Find **Local Storage** → `http://localhost:5173`
4. Click **Clear All** or delete the `token` entry
5. Refresh the page
6. **Login again**

### Option 2: Use Logout Button
1. If you can see the logout button, click it
2. Go to login page
3. **Login again** with your credentials

### Option 3: Clear LocalStorage via Console
1. Open browser console (F12)
2. Type: `localStorage.clear()`
3. Press Enter
4. Refresh page
5. **Login again**

## After Logging In:

✅ All 403 errors should disappear  
✅ Documents should load  
✅ Chat history should work  
✅ Export PDF should work  
✅ Clear History should work

## Why This Happened:

When you restart the backend, the JWT signing keys change, making old tokens invalid. This is normal - just need to get a fresh token by logging in again.

**DO THIS NOW** before trying anything else!
