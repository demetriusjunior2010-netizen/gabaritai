package br.gabaritai.app;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.util.Base64;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.core.content.FileProvider;
import androidx.webkit.WebViewAssetLoader;

import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.appcheck.FirebaseAppCheck;
import com.google.firebase.appcheck.playintegrity.PlayIntegrityAppCheckProviderFactory;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;

/** Mostra a página do app e faz o que ela não consegue: salvar arquivo, escolher arquivo e atualizar. */
public class MainActivity extends Activity {
    private static final String CASA = "appassets.androidplatform.net";
    private static final int SALVAR = 1, ESCOLHER = 2;
    private static long ultimaQueda = -10000;
    private WebView web;
    private boolean caiu, visivel;
    private byte[] paraSalvar;
    private ValueCallback<Uri[]> escolha;

    @Override
    protected void onCreate(Bundle estado) {
        super.onCreate(estado);
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);
        ligaProva();
        web = new WebView(this);
        SharedPreferences ap = getSharedPreferences("aparencia", MODE_PRIVATE);
        pinta(ap.getInt("cor", 0xFF000000), ap.getBoolean("claro", false));
        setContentView(web);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false);
        web.addJavascriptInterface(new Ponte(), "Android");
        WebViewAssetLoader arquivos = new WebViewAssetLoader.Builder().addPathHandler("/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return arquivos.shouldInterceptRequest(r.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (CASA.equals(r.getUrl().getHost())) return false;
                if ("https".equals(r.getUrl().getScheme())) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl()));
                    } catch (ActivityNotFoundException e) { /* sem navegador */ }
                }
                return true;
            }

            /** Com pouca memória, o Android pode encerrar a página. Abre de novo em vez de fechar o app. */
            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                long agora = android.os.SystemClock.elapsedRealtime();
                boolean repetiu = agora - ultimaQueda < 10000;
                ultimaQueda = agora;
                caiu = true;
                setContentView(new View(MainActivity.this));
                if (repetiu) finish();
                else recreate();
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> volta, FileChooserParams p) {
                if (escolha != null) escolha.onReceiveValue(null);
                escolha = volta;
                try {
                    startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), ESCOLHER);
                } catch (ActivityNotFoundException e) {
                    escolha = null;
                    return false;
                }
                return true;
            }
        });
        if (estado == null || web.restoreState(estado) == null) web.loadUrl("https://" + CASA + "/index.html");
    }

    /** Fundo e barras do sistema na cor do tema, já na abertura. */
    @SuppressWarnings("deprecation")
    private void pinta(int cor, boolean claro) {
        web.setBackgroundColor(cor);
        getWindow().setBackgroundDrawable(new ColorDrawable(cor));
        getWindow().setStatusBarColor(cor);
        getWindow().setNavigationBarColor(cor);
        getWindow().getDecorView().setSystemUiVisibility(claro ? View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0);
    }

    @Override
    public void onConfigurationChanged(Configuration c) {
        super.onConfigurationChanged(c);
        web.evaluateJavascript("window.__noite && window.__noite()", null);
    }

    @Override
    protected void onSaveInstanceState(Bundle b) {
        super.onSaveInstanceState(b);
        if (!caiu) web.saveState(b);
    }

    @Override
    protected void onStart() {
        super.onStart();
        visivel = true;
    }

    @Override
    protected void onStop() {
        visivel = false;
        super.onStop();
    }

    @Override
    protected void onDestroy() {
        stopService(new Intent(this, Trabalho.class));
        web.destroy();
        super.onDestroy();
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript("window.__voltar ? window.__voltar() : false", r -> {
            if (!"true".equals(r)) moveTaskToBack(true);
        });
    }

    @Override
    protected void onActivityResult(int pedido, int resultado, Intent dados) {
        Uri u = resultado == RESULT_OK && dados != null ? dados.getData() : null;
        if (pedido == ESCOLHER && escolha != null) {
            escolha.onReceiveValue(u == null ? null : new Uri[]{u});
            escolha = null;
        }
        if (pedido == SALVAR) {
            byte[] b = paraSalvar;
            paraSalvar = null;
            if (u == null || b == null) {
                avisa("__salvo", "cancelado");
                return;
            }
            new Thread(() -> {
                try (OutputStream s = getContentResolver().openOutputStream(u, "wt")) {
                    if (s == null) throw new IOException();
                    s.write(b);
                    s.flush();
                } catch (Exception e) {
                    avisa("__salvo", "falha");
                    return;
                }
                avisa("__salvo", null);
            }).start();
        }
    }

    /** App Check: o Google confirma que o pedido à IA vem deste app. */
    private void ligaProva() {
        if (!FirebaseApp.getApps(this).isEmpty()) return;
        FirebaseApp.initializeApp(this, new FirebaseOptions.Builder().setApiKey(BuildConfig.NUVEM_CHAVE).setProjectId(BuildConfig.NUVEM_PROJETO).setApplicationId(BuildConfig.NUVEM_APP).setGcmSenderId(BuildConfig.NUVEM_NUMERO).build());
        FirebaseAppCheck.getInstance().installAppCheckProviderFactory(PlayIntegrityAppCheckProviderFactory.getInstance());
    }

    private void avisa(String funcao, String erro) {
        runOnUiThread(() -> web.evaluateJavascript("window." + funcao + "(" + (erro == null ? "null" : JSONObject.quote(erro)) + ")", null));
    }

    /** Baixa o APK novo, confere o SHA-256 e abre a tela de instalação do Android. */
    private void baixar(String arquivo, String sha) {
        File pasta = new File(getCacheDir(), "atualizacao"), apk = new File(pasta, "gabaritai.apk");
        pasta.mkdirs();
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(BuildConfig.FONTE + arquivo).openConnection();
            c.setConnectTimeout(15000);
            c.setReadTimeout(30000);
            if (c.getResponseCode() != 200) throw new IOException("http");
            long total = c.getContentLengthLong(), lido = 0;
            int antes = -1;
            MessageDigest d = MessageDigest.getInstance("SHA-256");
            try (InputStream e = c.getInputStream(); OutputStream s = new FileOutputStream(apk)) {
                byte[] b = new byte[65536];
                for (int n; (n = e.read(b)) != -1; ) {
                    s.write(b, 0, n);
                    d.update(b, 0, n);
                    lido += n;
                    int p = total > 0 ? (int) (lido * 100 / total) : 0;
                    if (p != antes) {
                        antes = p;
                        runOnUiThread(() -> web.evaluateJavascript("window.__baixando(" + p + ")", null));
                    }
                }
            }
            StringBuilder h = new StringBuilder();
            for (byte x : d.digest()) h.append(String.format("%02x", x));
            if (!h.toString().equals(sha)) throw new IOException("arquivo incompleto");
            Uri u = FileProvider.getUriForFile(this, getPackageName() + ".arquivos", apk);
            runOnUiThread(() -> {
                startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(u, "application/vnd.android.package-archive").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
                avisa("__atualizado", null);
            });
        } catch (Exception e) {
            apk.delete();
            avisa("__atualizado", "download");
        } finally {
            if (c != null) c.disconnect();
        }
    }

    private class Ponte {
        @JavascriptInterface
        public int versao() {
            return BuildConfig.VERSION_CODE;
        }

        @JavascriptInterface
        public boolean noite() {
            return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        }

        @JavascriptInterface
        public void aparencia(String hex, boolean claro) {
            if (!hex.matches("#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})")) return;
            String h = hex.length() == 7 ? hex : "#" + hex.charAt(1) + hex.charAt(1) + hex.charAt(2) + hex.charAt(2) + hex.charAt(3) + hex.charAt(3);
            int cor = Color.parseColor(h);
            getSharedPreferences("aparencia", MODE_PRIVATE).edit().putInt("cor", cor).putBoolean("claro", claro).apply();
            runOnUiThread(() -> pinta(cor, claro));
        }

        /** A IA começou a montar um curso: segura o app acordado até descansa(). */
        @JavascriptInterface
        public void trabalha(String texto) {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 3);
                try {
                    startForegroundService(new Intent(MainActivity.this, Trabalho.class).putExtra("texto", texto));
                } catch (RuntimeException e) { /* o Android não deixa começar com o app fechado; segue sem a proteção */ }
            });
        }

        @JavascriptInterface
        public void descansa() {
            runOnUiThread(() -> stopService(new Intent(MainActivity.this, Trabalho.class)));
        }

        /** Só avisa quem está fora do app. */
        @JavascriptInterface
        public void pronto(String titulo, String texto) {
            runOnUiThread(() -> {
                if (!visivel) Trabalho.avisaPronto(MainActivity.this, titulo, texto);
            });
        }

        @JavascriptInterface
        public void prova() {
            FirebaseAppCheck.getInstance().getAppCheckToken(false).addOnCompleteListener(t -> {
                boolean ok = t.isSuccessful() && t.getResult() != null;
                String s = ok ? t.getResult().getToken() : String.valueOf(t.getException() == null ? "sem resposta" : t.getException().getMessage());
                web.evaluateJavascript("window.__prova(" + ok + "," + JSONObject.quote(s) + ")", null);
            });
        }

        @JavascriptInterface
        public void salvar(String nome, String tipo, String base64) {
            byte[] b = Base64.decode(base64, Base64.DEFAULT);
            runOnUiThread(() -> {
                paraSalvar = b;
                try {
                    startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(tipo).putExtra(Intent.EXTRA_TITLE, nome), SALVAR);
                } catch (ActivityNotFoundException e) {
                    paraSalvar = null;
                    avisa("__salvo", "falha");
                }
            });
        }

        @JavascriptInterface
        public void atualizar(String arquivo, String sha) {
            if (!arquivo.matches("[\\w.-]+\\.apk")) {
                avisa("__atualizado", "download");
                return;
            }
            if (!getPackageManager().canRequestPackageInstalls()) {
                runOnUiThread(() -> startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName()))));
                avisa("__atualizado", "permissao");
                return;
            }
            new Thread(() -> baixar(arquivo, sha)).start();
        }
    }
}
