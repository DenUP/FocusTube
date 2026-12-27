@echo off
setlocal
cd /d "%~dp0"
where git >nul 2>nul || goto missing
where node >nul 2>nul || goto missing
where npm >nul 2>nul || goto missing
if exist ".git" goto build
if exist "FocusTube-source" (
  echo Open FocusTube-source and run build-windows.cmd there.
  pause
  exit /b 1
)
git clone https://github.com/DenUP/FocusTube.git FocusTube-source || goto fail
cd FocusTube-source
:build
node --test test.mjs || goto fail
node build.mjs || goto fail
explorer "%CD%\DeArrow\dist"
echo Load the opened folder at chrome://extensions
pause
exit /b 0
:missing
echo Please install Git for Windows and Node.js 22 with npm.
:fail
pause
exit /b 1
