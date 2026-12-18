package com.aynikafa;

import android.Manifest;
import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.pm.PackageManager;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputConnection;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;

public class MainActivity extends Activity {
    private WebView web;

    /** Klavye, gizli cevabı öğrenip ikinci oyuncuya önermesin. */
    private static final class GizliWebView extends WebView {
        GizliWebView(Context c) { super(c); }

        @Override
        public InputConnection onCreateInputConnection(EditorInfo bilgi) {
            InputConnection b = super.onCreateInputConnection(bilgi);
            bilgi.imeOptions |= EditorInfo.IME_FLAG_NO_PERSONALIZED_LEARNING;
            return b;
        }
    }

    /** Oyunun çağırdığı tek telefon işlevi. Sonuç: "tamam", "izin" ya da "hata". */
    private final class Telefon {
        @JavascriptInterface
        public String resimKaydet(String base64, String ad) {
            try {
                byte[] veri = Base64.decode(base64, Base64.DEFAULT);
                if (Build.VERSION.SDK_INT >= 29) {
                    galeriyeYaz(veri, ad);
                } else {
                    if (checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
                        runOnUiThread(() -> requestPermissions(new String[] {Manifest.permission.WRITE_EXTERNAL_STORAGE}, 1));
                        return "izin";
                    }
                    eskiGaleriyeYaz(veri, ad);
                }
                return "tamam";
            } catch (IOException | RuntimeException e) {
                return "hata";
            }
        }
    }

    private void galeriyeYaz(byte[] veri, String ad) throws IOException {
        ContentResolver cozucu = getContentResolver();
        ContentValues bilgi = new ContentValues();
        bilgi.put(MediaStore.Images.Media.DISPLAY_NAME, ad);
        bilgi.put(MediaStore.Images.Media.MIME_TYPE, "image/png");
        bilgi.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Aynı Kafa");
        bilgi.put(MediaStore.Images.Media.IS_PENDING, 1);
        Uri yer = cozucu.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, bilgi);
        if (yer == null) throw new IOException("yer yok");
        try (OutputStream cikti = cozucu.openOutputStream(yer)) {
            if (cikti == null) throw new IOException("yazilamadi");
            cikti.write(veri);
        } catch (IOException | RuntimeException e) {
            cozucu.delete(yer, null, null);
            throw e;
        }
        bilgi.clear();
        bilgi.put(MediaStore.Images.Media.IS_PENDING, 0);
        cozucu.update(yer, bilgi, null, null);
    }

    private void eskiGaleriyeYaz(byte[] veri, String ad) throws IOException {
        File klasor = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_PICTURES), "Aynı Kafa");
        if (!klasor.isDirectory() && !klasor.mkdirs()) throw new IOException("klasor yok");
        File dosya = new File(klasor, ad);
        try (FileOutputStream cikti = new FileOutputStream(dosya)) { cikti.write(veri); }
        MediaScannerConnection.scanFile(this, new String[] {dosya.getPath()}, new String[] {"image/png"}, null);
    }

    @Override
    protected void onCreate(Bundle durum) {
        super.onCreate(durum);
        web = new GizliWebView(this);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.addJavascriptInterface(new Telefon(), "Telefon");
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.geriTusu ? geriTusu() : 'cik'", sonuc -> {
            if ("\"cik\"".equals(sonuc)) finish();
        });
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }
}
