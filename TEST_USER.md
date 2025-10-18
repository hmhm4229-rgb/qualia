# Test User Credentials

For local development and testing, the following test user is available:

## Credentials

- **Email**: `tester@qualia.local`
- **Password**: `TestPassword123!`

## Usage

1. Navigate to `/signin`
2. Enter the above credentials
3. Click "Sign in"

## Database

The test user is created in the database with:
- A proper bcrypt password hash
- Default role: `user`
- Created via: `scripts/check-test-user.ts`

## Verification

To verify the test user exists in the database:

```bash
npx tsx scripts/check-test-user.ts
```

This script will:
- Check if the user exists
- Display user information
- Create the user if it doesn't exist
- Add a password hash if missing

## Notes

- This user is for **development and testing only**
- Do not use these credentials in production
- The password uses bcrypt hashing for security
- Test user data may be reset during development
