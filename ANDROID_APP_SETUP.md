# 📱 Android App Connection Guide

## 🔗 Connect Your Android App to EasySave Flow

To connect your Android app to your web account, you'll need your unique User ID and configure the SMS settings properly.

### Step 1: Get Your User ID

1. **Open EasySave Flow web app**
2. **Go to Money Settings → SMS Integration → Debug Panel**
3. **Your User ID will be displayed in the debug information**
4. **Copy this User ID - it looks like: `123e4567-e89b-12d3-a456-426614174000`**

### Alternative Method:

1. Open browser developer tools (F12)
2. Go to Console tab
3. Type: `localStorage.getItem('supabase.auth.token')`
4. Look for the `user.id` field in the response

### Step 2: Configure Android App

In your Android app SMS settings, enter:

- **Server URL**: `https://YOUR_PROJECT_ID.supabase.co/functions/v1/process-sms-improved`
- **User ID**: `[The User ID you copied above]`
- **Authorization**: `Bearer YOUR_SUPABASE_ANON_KEY`

### Step 3: Enable SMS Processing

1. **Go to Money Settings → SMS Integration → Settings tab**
2. **Toggle "Enable SMS Integration" to ON**
3. **Choose your preferences**:
   - ✅ Auto-process Transactions (if you want automatic processing)
   - ✅ Require Manual Review (recommended for safety)
4. **Select Default Bank/Source** for SMS transactions
5. **Click "Save Settings"**

### Step 4: Test the Connection

1. **In the Debug Panel → Test Parser tab**
2. **Use "Test Full API" button** (requires deployed Edge Functions)
3. **Or send a real SMS from your Android app**
4. **Check the SMS logs in Debug Panel**

## 🔐 Security Notes

- **Never share your User ID** with others
- **User ID is unique to your account** - it ensures SMS transactions only go to your account
- **The Android app should validate the User ID** before sending SMS data

## 📋 Required Android App Features

Your Android app should:

1. **Read SMS messages** (with user permission)
2. **Filter bank/payment SMS** (from banks, UPI apps, etc.)
3. **Send SMS data to the web app endpoint** with:
   ```json
   {
     "user_id": "YOUR_USER_ID",
     "message_text": "Full SMS content",
     "received_at": "2024-01-15T10:30:00Z",
     "source": "SMS"
   }
   ```

## 🎯 Expected Workflow

1. **Bank sends SMS** → Android phone receives it
2. **Android app detects** bank SMS
3. **App sends SMS data** to web app with your User ID
4. **Web app parses** and processes transaction
5. **Transaction appears** in your expenses (if auto-process enabled)
6. **Or appears in pending review** (if manual review required)

---

**Need Help?** Check the SMS Debug Panel for logs and parsing results!
