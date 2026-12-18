# Builds AyniKafa.apk with the installed Android SDK. No downloads.
# Keep android\imza.jks: updates must be signed with the same key.
$ErrorActionPreference = 'Stop'
$sdk = "$env:LOCALAPPDATA\Android\Sdk"
$bt = "$sdk\build-tools\36.0.0"
$jar = "$sdk\platforms\android-36\android.jar"
$a = "$PSScriptRoot\android"
$o = "$PSScriptRoot\derleme"
function Test-Step($ad) { if ($LASTEXITCODE -ne 0) { throw "Failed: $ad" } }

if (Test-Path $o) { Remove-Item $o -Recurse -Force }
New-Item -ItemType Directory "$o\sinif" | Out-Null
& "$bt\aapt2.exe" compile --dir "$a\res" -o "$o\res.zip"; Test-Step 'aapt2 compile'
& "$bt\aapt2.exe" link -o "$o\ham.apk" -I $jar --manifest "$a\AndroidManifest.xml" -A "$PSScriptRoot\web" --min-sdk-version 26 --target-sdk-version 34 --version-code 5 --version-name 1.4 "$o\res.zip"; Test-Step 'aapt2 link'
& javac -encoding UTF-8 -source 8 -target 8 -Xlint:-options -bootclasspath $jar -classpath "$bt\core-lambda-stubs.jar" -d "$o\sinif" "$a\src\com\aynikafa\MainActivity.java"; Test-Step 'javac'
$siniflar = (Get-ChildItem "$o\sinif" -Recurse -Filter *.class).FullName
& "$bt\d8.bat" --release --min-api 26 --lib $jar --output $o $siniflar; Test-Step 'd8'
& jar uf "$o\ham.apk" -C $o classes.dex; Test-Step 'jar'
& "$bt\zipalign.exe" -f 4 "$o\ham.apk" "$o\hizali.apk"; Test-Step 'zipalign'
if (-not (Test-Path "$a\imza.jks")) {
  & keytool -genkeypair -keystore "$a\imza.jks" -storepass aynikafa -keypass aynikafa -alias oyun -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Ayni Kafa"; Test-Step 'keytool'
}
& "$bt\apksigner.bat" sign --ks "$a\imza.jks" --ks-pass pass:aynikafa --out "$PSScriptRoot\AyniKafa.apk" "$o\hizali.apk"; Test-Step 'apksigner'
Remove-Item $o -Recurse -Force
Remove-Item "$PSScriptRoot\AyniKafa.apk.idsig" -ErrorAction SilentlyContinue
Write-Output "OK: AyniKafa.apk"
