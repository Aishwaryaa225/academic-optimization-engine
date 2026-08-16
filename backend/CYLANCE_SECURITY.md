# Cylance Security Configuration Guide

## Issue: Cylance is blocking npm commands and script execution

## Solutions:

### 1. Add Cylance Exceptions (Recommended)

#### For npm and Node.js:
Add these paths to Cylance exceptions:
- `C:\Users\lenove\AppData\Roaming\npm\node_modules\*`
- `C:\Users\lenove\Desktop\academic-optimization-engine\node_modules\*`
- `C:\Users\lenove\Desktop\academic-optimization-engine\backend\node_modules\*`
- `C:\Users\lenove\Desktop\academic-optimization-engine\frontend\node_modules\*`
- `C:\Program Files\nodejs\node.exe`
- `C:\Program Files\nodejs\*`

#### For PowerShell/Command Prompt:
- `C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe`
- `C:\Windows\System32\cmd.exe`

### 2. Cylance Control Center Settings

#### Application Control:
1. Open Cylance Control Center
2. Navigate to **Application Control**
3. Add **Application Rules** for:
   - Node.js executables
   - npm scripts
   - Development tools

#### Memory Protection:
1. Navigate to **Memory Protection**
2. Add exceptions for:
   - Node.js processes
   - npm processes
   - Development environments

### 3. PowerShell Execution Policy

#### Set execution policy for development:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope Process
```

#### Create a trusted development policy:
```powershell
# Create trusted path
New-Item -Path "HKCU:\Software\Microsoft\PowerShell\1\ShellIds\Microsoft.PowerShell" -Force
Set-ItemProperty -Path "HKCU:\Software\Microsoft\PowerShell\1\ShellIds\Microsoft.PowerShell" -Name "ExecutionPolicy" -Value "RemoteSigned"
```

### 4. Windows Defender Exclusions

#### Add to Windows Defender:
```powershell
# Add folder exclusions
Add-MpPreference -ExclusionPath "C:\Users\lenove\Desktop\academic-optimization-engine"
Add-MpPreference -ExclusionPath "C:\Users\lenove\AppData\Roaming\npm"
Add-MpPreference -ExclusionPath "C:\Program Files\nodejs"

# Add process exclusions
Add-MpPreference -ExclusionProcess "node.exe"
Add-MpPreference -ExclusionProcess "npm.cmd"
Add-MpPreference -ExclusionProcess "powershell.exe"
```

### 5. Development Environment Setup

#### Create a development batch file:
```batch
@echo off
echo Setting up development environment...
REM Set trusted paths
powershell -Command "Set-ExecutionPolicy RemoteSigned -Scope Process"

REM Add to PATH if needed
set PATH=%PATH%;C:\Program Files\nodejs

REM Start development
echo Development environment ready!
cmd /k
```

### 6. Alternative: Use Yarn Package Manager

If npm continues to be blocked:
```cmd
# Install yarn
npm install -g yarn

# Use yarn instead of npm
yarn install
yarn add sqlite3
yarn start
```

### 7. Git Bash Alternative

Use Git Bash instead of PowerShell:
```bash
# Install packages
npm install sqlite3

# Start server
node server-fixed.js
```

### 8. Docker Alternative (Most Secure)

Use Docker to bypass security restrictions:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3001
CMD ["node", "server-fixed.js"]
```

## Quick Fix Steps:

1. **Immediate Fix**: Use Git Bash instead of PowerShell
2. **Short-term**: Add Cylance exceptions for Node.js paths
3. **Long-term**: Configure proper security policies

## Testing the Fix:

After configuration, test with:
```cmd
node --version
npm --version
npm install sqlite3
node server-fixed.js
```

## Security Best Practices:

- Keep exceptions minimal and specific
- Regularly review security logs
- Use development-specific policies
- Consider containerization for production
