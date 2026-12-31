@echo off
title EventEase - Smart Event Management System
echo ========================================================
echo ✨ Starting EventEase (MongoDB + Backend + Frontend)
echo ========================================================

powershell -ExecutionPolicy Bypass -File "%~dp0start-eventease.ps1"

echo.
echo Press any key to exit this launcher window...
pause >nul
