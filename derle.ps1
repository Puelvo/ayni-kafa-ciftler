# Builds AyniKafa.apk with the installed Android SDK. No downloads.
# Keep android\imza.jks: updates must be signed with the same key.
$ErrorActionPreference = 'Stop'
$sdk = "$env:LOCALAPPDATA\Android\Sdk"
$bt = "$sdk\build-tools\36.0.0"
$jar = "$sdk\platforms\android-36\android.jar"
function Test-Step($ad) { if ($LASTEXITCODE -ne 0) { throw "Failed: $ad" } }

# The SDK tools cannot read paths with Turkish letters, so build in a temp folder.
$k = Join-Path $env:TEMP "ayni-kafa-$PID"
$a = "$k\android"
$o = "$k\derleme"
New-Item -ItemType Directory "$o\sinif" -Force | Out-Null
try {
  Copy-Item -LiteralPath "$PSScriptRoot\android" -Destination $k -Recurse
  Copy-Item -LiteralPath "$PSScriptRoot\web" -Destination $k -Recurse
  & "$bt\aapt2.exe" compile --dir "$a\res" -o "$o\res.zip"; Test-Step 'aapt2 compile'
  & "$bt\aapt2.exe" link -o "$o\ham.apk" -I $jar --manifest "$a\AndroidManifest.xml" -A "$k\web" --min-sdk-version 26 --target-sdk-version 34 --version-code 9 --version-name 1.8 "$o\res.zip"; Test-Step 'aapt2 link'
  & javac -encoding UTF-8 -source 8 -target 8 -Xlint:-options -bootclasspath $jar -classpath "$bt\core-lambda-stubs.jar" -d "$o\sinif" "$a\src\com\aynikafa\MainActivity.java"; Test-Step 'javac'
  $siniflar = (Get-ChildItem "$o\sinif" -Recurse -Filter *.class).FullName
  & "$bt\d8.bat" --release --min-api 26 --lib $jar --output $o $siniflar; Test-Step 'd8'
  & jar uf "$o\ham.apk" -C $o classes.dex; Test-Step 'jar'
  & "$bt\zipalign.exe" -f 4 "$o\ham.apk" "$o\hizali.apk"; Test-Step 'zipalign'
  if (-not (Test-Path "$a\imza.jks")) {
    & keytool -genkeypair -keystore "$a\imza.jks" -storepass aynikafa -keypass aynikafa -alias oyun -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Ayni Kafa"; Test-Step 'keytool'
    Copy-Item "$a\imza.jks" -Destination "$PSScriptRoot\android\imza.jks"
  }
  & "$bt\apksigner.bat" sign --ks "$a\imza.jks" --ks-pass pass:aynikafa --out "$o\AyniKafa.apk" "$o\hizali.apk"; Test-Step 'apksigner'
  Copy-Item "$o\AyniKafa.apk" -Destination "$PSScriptRoot\AyniKafa.apk" -Force
  Write-Output "OK: AyniKafa.apk"
} finally {
  Remove-Item $k -Recurse -Force
}
