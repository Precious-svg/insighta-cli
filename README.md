# Insighta CLI

A command line interface for the Insighta Labs+ demographic intelligence platform.

## Installation

```bash
npm install -g .
```

## Usage

### Auth Commands

```bash
insighta login        # Login with GitHub
insighta logout       # Logout
insighta whoami       # Show current user
```

### Profile Commands

```bash
# List profiles
insighta profiles list
insighta profiles list --gender male
insighta profiles list --country NG
insighta profiles list --age-group adult
insighta profiles list --min-age 25 --max-age 40
insighta profiles list --sort-by age --order desc
insighta profiles list --page 2 --limit 20

# Get single profile
insighta profiles get <id>

# Search profiles
insighta profiles search "young males from nigeria"
insighta profiles search "females above 30"

# Create profile (admin only)
insighta profiles create --name "John Doe"

# Export profiles
insighta profiles export --format csv
insighta profiles export --format csv --gender male --country NG
```

## Authentication Flow

1. Run `insighta login`
2. Browser opens GitHub OAuth page
3. User authorizes
4. Tokens saved to `~/.insighta/credentials.json`
5. All subsequent commands use saved tokens automatically

## Token Handling

- Access token expires in 3 minutes
- CLI automatically refreshes tokens when expired
- If refresh fails, user is prompted to login again
- Credentials stored at `~/.insighta/credentials.json`

## Backend URL

https://hng-stage1-backend-production-4bcf.up.railway.app

insighta whoami
insighta profiles list
insighta profiles list --gender male
insighta profiles list --country NG --age-group adult
insighta profiles list --min-age 25 --max-age 40
insighta profiles list --sort-by age --order desc --page 1 --limit 10
insighta profiles get <id>
insighta profiles search "young males from nigeria"
insighta profiles create --name "John Doe"  # should fail as analyst
insighta logout