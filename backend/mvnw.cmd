@REM Maven Wrapper startup script for Windows
@REM
@setlocal

set MAVEN_PROJECTBASEDIR=%~dp0

@REM Find java.exe
set JAVA_HOME=C:\Program Files\OpenLogic\jdk-21.0.9.10-hotspot
set JAVACMD="%JAVA_HOME%\bin\java.exe"

set WRAPPER_JAR="%MAVEN_PROJECTBASEDIR%.mvn\wrapper\maven-wrapper.jar"
set WRAPPER_URL="https://repo.maven.apache.org/maven2/org/apache/maven/wrapper/maven-wrapper/3.2.0/maven-wrapper-3.2.0.jar"

@REM Download maven-wrapper.jar if not present
if not exist %WRAPPER_JAR% (
    echo Downloading Maven Wrapper...
    powershell -Command "Invoke-WebRequest -Uri %WRAPPER_URL% -OutFile %WRAPPER_JAR%"
)

%JAVACMD% ^
  -jar %WRAPPER_JAR% ^
  %*

@endlocal
