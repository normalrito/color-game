@echo off
setlocal
pushd "%~dp0" || exit /b 1

set "gameFiles=index.html styles.css script.js color-games.js theme.js sw.js assets push.cmd"

git rev-parse --verify --quiet "@{upstream}" >nul 2>&1
if errorlevel 1 goto no_upstream

echo Game files to publish:
git status --short --untracked-files=all -- %gameFiles%
if errorlevel 1 goto failed
echo(
echo Local commits not yet on the upstream branch:
git --no-pager log --oneline "@{upstream}..HEAD"
if errorlevel 1 goto failed
echo(

git add -A -- %gameFiles%
if errorlevel 1 goto failed

git diff --cached --quiet -- %gameFiles%
if errorlevel 2 goto failed
if not errorlevel 1 goto push

git commit --only -m "Update color game" -- %gameFiles%
if errorlevel 1 goto failed

:push
git -c push.default=upstream push
if errorlevel 1 goto failed
echo(
echo Push completed.
goto done

:no_upstream
echo Could not find an upstream branch. Check Git and the branch setup.
goto failed

:failed
echo(
echo Publish stopped. Check the Git message above.
pause
popd
exit /b 1

:done
pause
popd
exit /b 0
